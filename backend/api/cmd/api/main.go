package main

import (
	"context"
	"log"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/api/internal/config"
	adminHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/admin"
	apiHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/api"
	applicationHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/application"
	authHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/auth"
	deliveryHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/delivery"
	endpointHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/endpoint"
	eventHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/event"
	eventTypeHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/event-type"
	userHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/user"
	"github.com/ShivamIT23/TrueHook/backend/api/internal/server"
	adminService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/admin"
	apiService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/api"
	applicationService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/application"
	authService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/auth"
	deliveryService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/delivery"
	endpointService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/endpoint"
	eventService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/event"
	eventTypeService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/event-type"
	userService "github.com/ShivamIT23/TrueHook/backend/api/internal/service/user"
	"github.com/ShivamIT23/TrueHook/backend/packages/database"
	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/ShivamIT23/TrueHook/backend/packages/ratelimit"
)

func main() {
	// 1. Load configuration
	cfg := config.LoadConfig()

	if cfg.DATABASE_URL == "" {
		log.Fatal("DATABASE_URL is required")
	}

	ctx := context.Background()

	// 2. Initialize database connection pool
	pool, err := database.Connect(ctx, cfg.DATABASE_URL)
	if err != nil {
		log.Fatalf("Database connection failed: %v", err)
	} else {
		log.Println("Connected to the database")
	}

	defer database.Close(pool)

	// 3. Run database migrations
	if err := database.Migrate(ctx, pool); err != nil {
		log.Fatalf("Migration failed: %v", err)
	}

	// 4. Connect to NATS JetStream
	var natsClient *customNats.Client
	var publisher customNats.DeliveryPublisher
	if cfg.NATS_URL != "" {
		var err error
		natsClient, err = customNats.NewClient(cfg.NATS_URL)
		if err != nil {
			log.Printf("Warning: NATS connection failed: %v", err)
		} else {
			defer natsClient.Close()
			log.Println("Connected to NATS JetStream")

			if _, err := natsClient.EnsureDeliveryStream(ctx); err != nil {
				log.Printf("Warning: Failed to ensure delivery stream: %v", err)
			} else {
				log.Println("NATS delivery stream is ready")
			}
			publisher = natsClient
		}
	}

	dbQueries := core.New(pool)

	newAuthService := authService.NewService(dbQueries, cfg.JWT_SECRET)

	authHandler := authHandler.NewHandler(newAuthService)

	newApplicationService := applicationService.NewService(dbQueries)

	applicationHandler := applicationHandler.NewHandler(newApplicationService)

	newEndpointService := endpointService.NewService(dbQueries, cfg.ENCRYPTION_KEY)

	endpointHandler := endpointHandler.NewHandler(newEndpointService)

	newEventTypeService := eventTypeService.NewService(dbQueries)

	eventTypeHandler := eventTypeHandler.NewHandler(newEventTypeService)

	newEventHandler := eventService.NewService(dbQueries, publisher)

	eventHandler := eventHandler.NewHandler(newEventHandler)

	newDeliveryService := deliveryService.NewService(dbQueries, publisher)

	deliveryHandler := deliveryHandler.NewHandler(newDeliveryService)

	newUserService := userService.NewService(dbQueries)

	userHandler := userHandler.NewHandler(newUserService)

	newAdminService := adminService.NewService(dbQueries, pool, cfg.JWT_SECRET)

	adminHandler := adminHandler.NewHandler(newAdminService)

	newAPIService := apiService.NewService(dbQueries)

	apiHandler := apiHandler.NewHandler(newAPIService)

	// 5. Assemble HTTP Router
	router := server.NewRouter(server.RouterConfig{
		Repo:               dbQueries,
		DBPool:             pool,
		NatsClient:         natsClient,
		AdminHandler:       adminHandler,
		APIHandler:         apiHandler,
		AuthHandler:        authHandler,
		ApplicationHandler: applicationHandler,
		EndpointHandler:    endpointHandler,
		EventTypeHandler:   eventTypeHandler,
		EventHandler:       eventHandler,
		DeliveryHandler:    deliveryHandler,
		UserHandler:        userHandler,
	})

	// 6. Initialize Global Token-Bucket Rate Limiter (50 req/sec, burst 100)
	limiter := ratelimit.NewLimiter(50, 100, 5*time.Minute)
	defer limiter.Close()

	// 7. Start HTTP Server with Graceful Shutdown
	srv := server.New(cfg, router, limiter)
	if err := srv.Start(); err != nil {
		log.Fatalf("Server stopped with error: %v", err)
	}

}
