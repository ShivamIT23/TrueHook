package server

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/api/internal/config"
	"github.com/ShivamIT23/TrueHook/backend/api/internal/openapi"
	adminRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/admin"
	apiRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/api"
	applicationRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/application"
	authRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/auth"
	deliveryRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/delivery"
	endpointRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/endpoint"
	eventRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/event"
	eventTypeRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/event-type"
	userRoutes "github.com/ShivamIT23/TrueHook/backend/api/internal/routes/user"
	adminHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/admin"
	apiHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/api"
	applicationHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/application"
	authHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/auth"
	deliveryHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/delivery"
	endpointHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/endpoint"
	eventHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/event"
	eventTypeHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/event-type"
	userHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/user"
	"github.com/ShivamIT23/TrueHook/backend/packages/common/response"
	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/jackc/pgx/v5/pgxpool"
)

// RouterConfig contains dependencies required to assemble all routes.
type RouterConfig struct {
	Repo               *core.Queries
	DBPool             *pgxpool.Pool
	NatsClient         *customNats.Client
	AdminHandler       *adminHandler.Handler
	APIHandler         *apiHandler.Handler
	AuthHandler        *authHandler.Handler
	ApplicationHandler *applicationHandler.Handler
	EndpointHandler    *endpointHandler.Handler
	EventTypeHandler   *eventTypeHandler.Handler
	EventHandler       *eventHandler.Handler
	DeliveryHandler    *deliveryHandler.Handler
	UserHandler        *userHandler.Handler
}

// NewRouter builds the root http.ServeMux with health checks and module routes.
func NewRouter(cfg RouterConfig) *http.ServeMux {
	mux := http.NewServeMux()

	jwt_secret := config.AppConfig.JWT_SECRET

	// Root endpoint
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		response.Success(w, http.StatusOK, "TrueHook API is running", map[string]string{
			"version": "v1",
			"status":  "operational",
		})
	})

	// Liveness probe (cheap check for process vitality)
	mux.HandleFunc("GET /livez", func(w http.ResponseWriter, r *http.Request) {
		response.Success(w, http.StatusOK, "TrueHook process is alive", map[string]string{
			"status": "alive",
		})
	})

	// Readiness probe & Deep health check (checks DB connection pool and NATS broker)
	checkHealth := func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		dbStatus := "healthy"
		if cfg.DBPool != nil {
			if err := cfg.DBPool.Ping(ctx); err != nil {
				dbStatus = fmt.Sprintf("unhealthy: %v", err)
			}
		}

		natsStatus := "healthy"
		if cfg.NatsClient != nil && cfg.NatsClient.Conn() != nil {
			if !cfg.NatsClient.Conn().IsConnected() {
				natsStatus = "disconnected"
			}
		}

		isHealthy := dbStatus == "healthy" && natsStatus == "healthy"
		if !isHealthy {
			response.Fail(w, http.StatusServiceUnavailable, "Service dependencies unhealthy", map[string]string{
				"database": dbStatus,
				"nats":     natsStatus,
			}, "DEPENDENCY_UNHEALTHY")
			return
		}

		response.Success(w, http.StatusOK, "TrueHook API dependencies healthy", map[string]string{
			"status":   "healthy",
			"database": dbStatus,
			"nats":     natsStatus,
		})
	}

	mux.HandleFunc("GET /healthz", checkHealth)
	mux.HandleFunc("GET /readyz", checkHealth)

	// Register module routes
	if cfg.AdminHandler != nil {
		adminRoutes.AdminRoutes(mux, cfg.AdminHandler, jwt_secret)
	}
	if cfg.APIHandler != nil {
		apiRoutes.APIRoutes(mux, cfg.APIHandler, jwt_secret)
	}
	if cfg.AuthHandler != nil {
		authRoutes.AuthRoutes(mux, cfg.AuthHandler)
	}
	if cfg.ApplicationHandler != nil {
		applicationRoutes.ApplicationRoutes(mux, cfg.ApplicationHandler, jwt_secret)
	}
	if cfg.EndpointHandler != nil {
		endpointRoutes.EndpointRoutes(mux, cfg.EndpointHandler, jwt_secret)
	}
	if cfg.EventTypeHandler != nil {
		eventTypeRoutes.EventTypeRoutes(mux, cfg.EventTypeHandler, jwt_secret)
	}
	if cfg.EventHandler != nil {
		eventRoutes.EventRoutes(mux, cfg.EventHandler, jwt_secret, cfg.Repo)
	}
	if cfg.DeliveryHandler != nil {
		deliveryRoutes.DeliveryRoutes(mux, cfg.DeliveryHandler, jwt_secret)
	}
	if cfg.UserHandler != nil {
		userRoutes.UserRoutes(mux, cfg.UserHandler, jwt_secret)
	}

	// Register code-first Huma OpenAPI 3.1 specification (/openapi.json, /openapi.yaml)
	openapi.NewSpec(mux)

	return mux
}
