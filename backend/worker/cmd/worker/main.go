package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/database"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/ShivamIT23/TrueHook/backend/worker/internal/circuitbreaker"
	"github.com/ShivamIT23/TrueHook/backend/worker/internal/delivery"
	"github.com/ShivamIT23/TrueHook/backend/worker/internal/outbox"
	"github.com/ShivamIT23/TrueHook/backend/worker/internal/pruner"
	"github.com/ShivamIT23/TrueHook/backend/worker/internal/retry"
	"github.com/joho/godotenv"
)

func main() {
	for _, envPath := range []string{"../.env", "backend/.env", ".env", "../../.env"} {
		if err := godotenv.Load(envPath); err == nil {
			break
		}
	}

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		log.Fatal("DATABASE_URL is required")
	}

	natsURL := os.Getenv("NATS_URL")
	if natsURL == "" {
		natsURL = "nats://localhost:4222"
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// 1. Connect to PostgreSQL
	pool, err := database.Connect(ctx, databaseURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer database.Close(pool)
	log.Println("[worker] Connected to PostgreSQL")

	// 2. Connect to NATS JetStream
	natsClient, err := customNats.NewClient(natsURL)
	if err != nil {
		log.Fatalf("Failed to connect to NATS: %v", err)
	}
	defer natsClient.Close()
	log.Println("[worker] Connected to NATS JetStream")

	// 3. Initialize background workers
	encryptionKey := os.Getenv("ENCRYPTION_KEY")
	if encryptionKey == "" {
		encryptionKey = "truehook-dev-encryption-key-32bytes!"
	}

	deliveryWorker := delivery.New(delivery.Config{
		DBPool:        pool,
		NatsClient:    natsClient,
		Concurrency:   10,
		MaxAttempts:   5,
		EncryptionKey: encryptionKey,
	})

	retryWorker := retry.New(retry.Config{
		DBPool:     pool,
		NatsClient: natsClient,
	})

	outboxWorker := outbox.New(outbox.Config{
		DBPool:     pool,
		NatsClient: natsClient,
	})

	prunerWorker := pruner.New(pruner.Config{
		DBPool: pool,
	})

	circuitBreakerWorker := circuitbreaker.New(circuitbreaker.Config{
		DBPool: pool,
	})

	// 4. Start lightweight health probe server for Kubernetes/container orchestration
	healthPort := os.Getenv("WORKER_HEALTH_PORT")
	if healthPort == "" {
		healthPort = "8081"
	}

	healthMux := http.NewServeMux()
	healthMux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})
	healthMux.HandleFunc("/livez", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"alive"}`))
	})
	healthMux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		dbErr := pool.Ping(r.Context())
		natsConn := natsClient.Conn()
		if dbErr != nil || natsConn == nil || !natsConn.IsConnected() {
			w.WriteHeader(http.StatusServiceUnavailable)
			_, _ = w.Write([]byte(`{"status":"degraded"}`))
			return
		}
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"ready"}`))
	})

	healthServer := &http.Server{
		Addr:    ":" + healthPort,
		Handler: healthMux,
	}

	go func() {
		log.Printf("[worker] Health probe server listening on :%s", healthPort)
		if err := healthServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Printf("[worker] Health server error: %v", err)
		}
	}()

	// 5. Start all workers concurrently with graceful shutdown
	var wg sync.WaitGroup

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := deliveryWorker.Start(ctx); err != nil {
			log.Printf("[delivery] Worker exited: %v", err)
		}
	}()

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := retryWorker.Start(ctx); err != nil {
			log.Printf("[retry] Worker exited: %v", err)
		}
	}()

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := outboxWorker.Start(ctx); err != nil {
			log.Printf("[outbox] Worker exited: %v", err)
		}
	}()

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := prunerWorker.Start(ctx); err != nil {
			log.Printf("[pruner] Worker exited: %v", err)
		}
	}()

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := circuitBreakerWorker.Start(ctx); err != nil {
			log.Printf("[circuit-breaker] Worker exited: %v", err)
		}
	}()

	log.Println("[worker] All 5 background workers running cleanly. Press Ctrl+C to terminate.")
	<-ctx.Done()
	log.Println("[worker] Shutdown initiated, waiting for all workers to finish...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer shutdownCancel()
	_ = healthServer.Shutdown(shutdownCtx)

	wg.Wait()
	log.Println("[worker] All workers terminated gracefully.")
}
