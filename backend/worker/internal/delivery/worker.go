package delivery

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"sync"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/crypto"
	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	"github.com/ShivamIT23/TrueHook/backend/packages/httpclient"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/ShivamIT23/TrueHook/backend/packages/signature"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/nats-io/nats.go/jetstream"
)

const (
	DefaultConcurrency = 10
	DefaultMaxAttempts = 5
)

// Config sets up the delivery worker options.
type Config struct {
	DBPool        *pgxpool.Pool
	NatsClient    *customNats.Client
	HTTPClient    *http.Client
	Concurrency   int
	MaxAttempts   int32
	EncryptionKey string
}

// Worker handles reliable webhook delivery, HMAC-SHA256 signing, and SSRF-safe HTTP execution.
type Worker struct {
	pool          *pgxpool.Pool
	repo          *core.Queries
	natsClient    *customNats.Client
	httpClient    *http.Client
	concurrency   int
	maxAttempts   int32
	encryptionKey string
}

// New constructs a delivery Worker with default safe timeouts and SSRF protection.
func New(cfg Config) *Worker {
	concurrency := cfg.Concurrency
	if concurrency <= 0 {
		concurrency = DefaultConcurrency
	}

	maxAttempts := cfg.MaxAttempts
	if maxAttempts <= 0 {
		maxAttempts = DefaultMaxAttempts
	}

	client := cfg.HTTPClient
	if client == nil {
		client = httpclient.NewSSRFSafeClient(15 * time.Second)
	}

	return &Worker{
		pool:          cfg.DBPool,
		repo:          core.New(cfg.DBPool),
		natsClient:    cfg.NatsClient,
		httpClient:    client,
		concurrency:   concurrency,
		maxAttempts:   maxAttempts,
		encryptionKey: cfg.EncryptionKey,
	}
}

// CalculateBackoff calculates exponential backoff with +/- 20% randomized jitter.
func CalculateBackoff(attempt int32) time.Duration {
	baseDelays := []time.Duration{
		10 * time.Second,
		1 * time.Minute,
		5 * time.Minute,
		30 * time.Minute,
		2 * time.Hour,
		6 * time.Hour,
	}

	idx := int(attempt - 1)
	if idx < 0 {
		idx = 0
	}
	if idx >= len(baseDelays) {
		idx = len(baseDelays) - 1
	}

	base := baseDelays[idx]
	jitterFactor := 0.8 + (rand.Float64() * 0.4)
	return time.Duration(float64(base) * jitterFactor)
}

// IsRetryable checks whether an HTTP response status or connection error justifies retrying.
func IsRetryable(statusCode int, err error) bool {
	if err != nil {
		return true // network, DNS, timeout, or dropped connection
	}

	if statusCode >= 200 && statusCode < 300 {
		return false
	}

	if statusCode == http.StatusTooManyRequests {
		return true
	}

	if statusCode >= 500 && statusCode <= 599 {
		return true
	}

	return false
}

// ProcessDelivery executes a single delivery job: loads payload, signs request, executes HTTP dispatch,
// logs the attempt, and updates delivery state machine (success, retrying, failed).
func (w *Worker) ProcessDelivery(ctx context.Context, msg customNats.DeliveryMessage) error {
	delUUID, err := core.StringToPGUUID(msg.DeliveryID)
	if err != nil {
		return fmt.Errorf("invalid delivery ID: %w", err)
	}

	// 1. Load delivery and endpoint metadata in one query
	del, err := w.repo.GetDeliveryForExecution(ctx, delUUID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			log.Printf("[delivery] Delivery %s not found in DB, skipping", msg.DeliveryID)
			return nil
		}
		return fmt.Errorf("failed to fetch delivery %s: %w", msg.DeliveryID, err)
	}

	// 2. Idempotency guard: skip if already completed
	if del.DeliveryStatus == "success" || del.DeliveryStatus == "failed" || del.DeliveryStatus == "cancelled" {
		log.Printf("[delivery] Delivery %s already in terminal state (%s), skipping", msg.DeliveryID, del.DeliveryStatus)
		return nil
	}

	// 3. Endpoint check: skip if endpoint was disabled or deleted
	if !del.EndpointEnabled {
		log.Printf("[delivery] Endpoint for delivery %s is disabled, marking cancelled", msg.DeliveryID)
		_ = w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
			ID:            del.DeliveryID,
			Status:        "cancelled",
			Attempts:      del.DeliveryAttempts,
			NextAttemptAt: core.NewTimestamp(),
		})
		return nil
	}

	// 4. Update status to 'delivering'
	_ = w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
		ID:            del.DeliveryID,
		Status:        "delivering",
		Attempts:      del.DeliveryAttempts,
		NextAttemptAt: core.NewTimestamp(),
	})

	// 5. Construct HTTP request with HMAC-SHA256 signature
	eventUUID := core.PgUUIDToUUID(del.EventID).String()
	timestamp := time.Now().UTC().Unix()

	signingSecret := del.EndpointSecret
	if w.encryptionKey != "" {
		if decrypted, err := crypto.Decrypt(del.EndpointSecret, w.encryptionKey); err == nil {
			signingSecret = decrypted
		}
	}

	sig, err := signature.Sign(signingSecret, eventUUID, timestamp, del.EventPayload)
	if err != nil {
		return fmt.Errorf("failed to sign webhook payload: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, del.EndpointUrl, bytes.NewReader(del.EventPayload))
	if err != nil {
		return fmt.Errorf("failed to construct HTTP request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("User-Agent", "TrueHook-Delivery-Worker/1.0")
	req.Header.Set(signature.HeaderWebhookID, core.PgUUIDToUUID(del.DeliveryID).String())
	req.Header.Set("TrueHook-Event-Id", eventUUID)
	req.Header.Set("TrueHook-Event", del.EventTypeName)
	req.Header.Set(signature.HeaderWebhookTimestamp, fmt.Sprintf("%d", timestamp))
	req.Header.Set(signature.HeaderWebhookSignature, sig)

	// 6. Execute dispatch via SSRF-safe client
	summary := httpclient.ExecuteRequest(ctx, w.httpClient, req)

	// 7. Record attempt
	currentAttempt := int32(1)
	if del.DeliveryAttempts.Valid {
		currentAttempt = del.DeliveryAttempts.Int32 + 1
	}

	sanitizedHeaders := httpclient.SanitizeHeaders(req.Header)
	reqHeadersBytes, _ := json.Marshal(sanitizedHeaders)

	var respStatus pgtype.Int4
	if summary.StatusCode > 0 {
		respStatus = pgtype.Int4{Int32: int32(summary.StatusCode), Valid: true}
	}

	_, _ = w.repo.CreateDeliveryAttempt(ctx, core.CreateDeliveryAttemptParams{
		DeliveryID:     del.DeliveryID,
		AttemptNumber:  currentAttempt,
		RequestHeaders: reqHeadersBytes,
		ResponseStatus: respStatus,
		ResponseBody:   core.StringToText(summary.ResponseBody),
		ErrorMessage:   core.StringToText(summary.ErrorMessage),
		DurationMs:     pgtype.Int4{Int32: summary.DurationMs, Valid: true},
	})

	// 8. Evaluate delivery outcome & state transitions
	if summary.StatusCode >= 200 && summary.StatusCode < 300 {
		log.Printf("[delivery] Delivery %s succeeded (status %d, duration %dms)", msg.DeliveryID, summary.StatusCode, summary.DurationMs)
		return w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
			ID:            del.DeliveryID,
			Status:        "success",
			Attempts:      pgtype.Int4{Int32: currentAttempt, Valid: true},
			NextAttemptAt: pgtype.Timestamptz{Valid: false},
		})
	}

	var requestErr error
	if summary.ErrorMessage != "" {
		requestErr = errors.New(summary.ErrorMessage)
	}

	retryable := IsRetryable(summary.StatusCode, requestErr)
	if !retryable || currentAttempt >= w.maxAttempts {
		log.Printf("[delivery] Delivery %s failed permanently (attempt %d/%d, status %d, retryable=%v)",
			msg.DeliveryID, currentAttempt, w.maxAttempts, summary.StatusCode, retryable)

		return w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
			ID:            del.DeliveryID,
			Status:        "failed",
			Attempts:      pgtype.Int4{Int32: currentAttempt, Valid: true},
			NextAttemptAt: pgtype.Timestamptz{Valid: false},
		})
	}

	// Schedule next retry with exponential backoff & jitter
	backoff := CalculateBackoff(currentAttempt)
	nextAttemptTime := time.Now().UTC().Add(backoff)
	log.Printf("[delivery] Delivery %s failed (status %d). Scheduling attempt %d in %v (at %s)",
		msg.DeliveryID, summary.StatusCode, currentAttempt+1, backoff, nextAttemptTime.Format(time.RFC3339))

	return w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
		ID:            del.DeliveryID,
		Status:        "retrying",
		Attempts:      pgtype.Int4{Int32: currentAttempt, Valid: true},
		NextAttemptAt: core.TimeToTimestamp(nextAttemptTime),
	})
}

// Start launches the delivery consumer worker pool reading from NATS JetStream.
func (w *Worker) Start(ctx context.Context) error {
	stream, err := w.natsClient.EnsureDeliveryStream(ctx)
	if err != nil {
		return fmt.Errorf("failed to ensure NATS delivery stream: %w", err)
	}

	consumer, err := stream.CreateOrUpdateConsumer(ctx, jetstream.ConsumerConfig{
		Durable:       customNats.ConsumerDeliveryWorker,
		AckPolicy:     jetstream.AckExplicitPolicy,
		FilterSubject: customNats.SubjectWebhookDeliver,
		MaxDeliver:    10,
	})
	if err != nil {
		return fmt.Errorf("failed to create NATS consumer: %w", err)
	}

	log.Printf("[delivery] Webhook Delivery Worker started with %d workers (max attempts: %d)", w.concurrency, w.maxAttempts)

	var wg sync.WaitGroup
	semaphore := make(chan struct{}, w.concurrency)

	for {
		select {
		case <-ctx.Done():
			log.Println("[delivery] Shutdown signal received, waiting for in-flight deliveries to complete...")
			wg.Wait()
			log.Println("[delivery] Delivery worker stopped cleanly")
			return nil
		default:
			msgs, err := consumer.Fetch(10, jetstream.FetchMaxWait(2*time.Second))
			if err != nil && !errors.Is(err, context.DeadlineExceeded) && !errors.Is(err, natsErrorTimeout) {
				time.Sleep(200 * time.Millisecond)
				continue
			}

			for msg := range msgs.Messages() {
				var deliveryMsg customNats.DeliveryMessage
				if err := json.Unmarshal(msg.Data(), &deliveryMsg); err != nil {
					log.Printf("[delivery] Failed to unmarshal delivery job: %v, acking to discard", err)
					_ = msg.Ack()
					continue
				}

				semaphore <- struct{}{}
				wg.Add(1)

				go func(m jetstream.Msg, job customNats.DeliveryMessage) {
					defer func() {
						<-semaphore
						wg.Done()
					}()

					jobCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
					defer cancel()

					processErr := w.ProcessDelivery(jobCtx, job)
					if processErr != nil {
						log.Printf("[delivery] Error processing delivery %s: %v", job.DeliveryID, processErr)
						_ = m.Nak()
					} else {
						_ = m.Ack()
					}
				}(msg, deliveryMsg)
			}
		}
	}
}

var natsErrorTimeout = errors.New("nats: timeout")
