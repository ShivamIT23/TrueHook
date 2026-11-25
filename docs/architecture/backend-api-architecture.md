# Go Backend System Architecture (Production REST API Standard)

This document defines the standardized project architecture, layer separation, directory blueprint, and coding conventions for production Go backend services. It is derived directly from the production architecture of `backend/api`.

Use this standard whenever:
1. Adding new APIs, endpoints, or domains inside `backend/api`.
2. Scaffolding a brand new Go backend service or new project from scratch.

---

## 1. Architectural Philosophy

1. **Clean Layered Architecture with Strict Dependency Flow**:
   ```
   [Routes] ──> [Handlers] ──> [Service Interface] ──> [Database / Repository / Message Bus]
     │              │                  │
     └── Middleware └── Types & DTOs ──┘
   ```
   - **Routes (`internal/routes/<domain>/`)**: Define HTTP method and path patterns (Go 1.22+ `http.ServeMux`), bind authentication and rate-limiting middleware.
   - **Handlers (`internal/handlers/<domain>/`)**: Pure HTTP translation layer. Parse path parameters, decode JSON with memory limits (`http.MaxBytesReader`), invoke service methods, map sentinel errors to HTTP status codes, and return standard JSON envelopes.
   - **Service (`internal/service/<domain>/`)**: Pure business logic layer. Completely decoupled from HTTP request/response objects. Accepts `context.Context` and strongly typed DTOs, validates business invariants, interacts with database repositories/queues, and returns domain models with explicit sentinel errors.
   - **Types (`internal/types/<domain>/`)**: Single source of truth for each domain. Houses the `Service` interface contract, request/response DTO structs, and domain sentinel errors (`ErrNotFound`, `ErrUnauthorized`, etc.).
   - **Server & Routes Assembly (`internal/server/`)**: Global HTTP server configuration, timeout safeguards, middleware chaining (Logger -> Recovery -> CORS), health checks, and route registration.

2. **Decoupling via Interfaces for Instant Testability**:
   Handlers **never** depend on concrete service structs. They depend exclusively on `types.<domain>.Service` interfaces. This enables 100% mockable, isolated unit testing of handlers without spinning up databases or network listeners.

3. **Standardized Response Envelope**:
   All endpoints return a uniform JSON schema (`response.Success` / `response.Fail`):
   ```json
   {
     "status": true,
     "message": "Operation successful",
     "data": { ... },
     "error": null
   }
   ```
   Errors follow:
   ```json
   {
     "status": false,
     "message": "Invalid request payload",
     "data": null,
     "error": {
       "message": "Invalid request payload",
       "detail": "url is required",
       "code": "INVALID_REQUEST_BODY"
     }
   }
   ```

4. **Context Propagation & Authentication**:
   `context.Context` is passed down every I/O call. Authentication middleware extracts the JWT bearer token, verifies claims, and attaches `user_id`, `email`, and `role` to the request context. Services read identity exclusively from context.

5. **Graceful Shutdown & Production Hardening**:
   The HTTP server enforces explicit `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, and `IdleTimeout`. OS signals (`SIGINT`, `SIGTERM`) trigger graceful shutdown with a bounded drain timeout.

---

## 2. Directory Blueprint

```text
backend/
├── go.work                         # Multi-module workspace (if monorepo)
├── api/
│   ├── go.mod                      # API Go module
│   ├── go.sum
│   ├── cmd/
│   │   └── api/
│   │       └── main.go             # Entrypoint: loads config, DB pool, services, router, server
│   │
│   └── internal/
│       ├── config/                 # Environment & configuration loading
│       │   ├── config.go           # Struct mapping, godotenv traversal, fallback defaults
│       │   └── config_test.go
│       │
│       ├── server/                 # HTTP server lifecycle & routing hub
│       │   ├── server.go           # Production http.Server, timeout hardening, graceful shutdown
│       │   └── routes.go           # RouterConfig, health checks (/healthz), domain route registration
│       │
│       ├── middleware/             # Cross-cutting HTTP middleware
│       │   └── middleware.go       # Logger, Recovery, CORS, RequireAuth, Context getters
│       │
│       ├── lib/                    # Shared internal utilities (JWT, crypto, hashing)
│       │   └── jwt.go
│       │
│       ├── types/                  # Domain contracts, DTOs & sentinel errors
│       │   └── <domain>/
│       │       └── type.go         # Service interface, Request DTOs, Response DTOs, Err* vars
│       │
│       ├── handlers/               # HTTP presentation controllers
│       │   └── <domain>/
│       │       ├── handler.go      # Request decoding, validation, error mapping, JSON writing
│       │       └── handler_test.go # Table-driven tests using mockService
│       │
│       ├── service/                # Business logic implementation
│       │   └── <domain>/
│       │       ├── service.go      # Concrete service struct implementing types.<domain>.Service
│       │       └── service_test.go # Unit tests for business rules & repository interactions
│       │
│       └── routes/                 # URL path declarations
│           └── <domain>/
│               └── routes.go       # Go 1.22+ mux.Handle("METHOD /path", auth(handler))
│
└── packages/                       # Shared packages (reusable across services & workers)
    ├── common/
    │   ├── errors/errors.go        # Standard AppError definition
    │   └── response/response.go    # Success(), Fail(), WriteJSON() helpers
    └── database/                   # Database connection & sqlc queries
        ├── pool.go                 # pgxpool lifecycle
        └── core/                   # sqlc generated queries & models
```

---

## 3. Step-by-Step Implementation Guide for New APIs

### Step 1: Types & Service Interface (`internal/types/<domain>/type.go`)

Always start by defining the domain contract:
1. `Service` interface
2. Request DTO structs with `json` tags
3. Safe public Response DTO structs (never expose raw DB models or encrypted secrets)
4. Sentinel errors (`var Err* = errors.New(...)`)

```go
package widget

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
)

// Service defines the business contract for the widget domain.
type Service interface {
	CreateWidget(ctx context.Context, req CreateWidgetRequest) (*WidgetResponse, error)
	GetWidget(ctx context.Context, id string) (*WidgetResponse, error)
	ListWidgets(ctx context.Context, applicationId string) (*WidgetListResponse, error)
	DeleteWidget(ctx context.Context, id string) error
}

// Request DTOs
type CreateWidgetRequest struct {
	ApplicationID string `json:"application_id"`
	Name          string `json:"name"`
	TargetURL     string `json:"target_url"`
}

type GetWidgetRequest struct {
	ID string `json:"id"`
}

// Response DTOs
type WidgetResponse struct {
	ID            uuid.UUID `json:"id"`
	ApplicationID uuid.UUID `json:"application_id"`
	Name          string    `json:"name"`
	TargetURL     string    `json:"target_url"`
	CreatedAt     time.Time `json:"created_at"`
}

type WidgetListResponse struct {
	Widgets []WidgetResponse `json:"widgets"`
	Total   int              `json:"total"`
}

// Domain Sentinel Errors
var (
	ErrWidgetNotFound      = errors.New("widget not found")
	ErrWidgetAlreadyExists = errors.New("widget with this name already exists")
	ErrInvalidWidgetName   = errors.New("widget name must be between 3 and 100 characters")
	ErrInvalidTargetURL    = errors.New("target url must be a valid http or https URL")
	ErrNotAuthorized       = errors.New("not authorized to access this widget")
)
```

---

### Step 2: Service Implementation (`internal/service/<domain>/service.go`)

The service implements `types.<domain>.Service`. It receives dependencies (database queries, NATS publishers, logger) via dependency injection.

```go
package widget

import (
	"context"
	"net/url"
	"strings"

	TrueHookMiddleware "github.com/ShivamIT23/TrueHook/backend/api/internal/middleware"
	widgetTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/widget"
	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	"github.com/google/uuid"
)

type service struct {
	repo *core.Queries
}

// NewService constructs a concrete widgetTypes.Service.
func NewService(repo *core.Queries) widgetTypes.Service {
	return &service{repo: repo}
}

func (s *service) CreateWidget(ctx context.Context, req widgetTypes.CreateWidgetRequest) (*widgetTypes.WidgetResponse, error) {
	// 1. Business validation
	if len(strings.TrimSpace(req.Name)) < 3 || len(req.Name) > 100 {
		return nil, widgetTypes.ErrInvalidWidgetName
	}
	parsedURL, err := url.ParseRequestURI(req.TargetURL)
	if err != nil || (parsedURL.Scheme != "http" && parsedURL.Scheme != "https") {
		return nil, widgetTypes.ErrInvalidTargetURL
	}

	// 2. Extract authenticated user context
	userID, ok := TrueHookMiddleware.GetUserID(ctx)
	if !ok {
		return nil, widgetTypes.ErrNotAuthorized
	}

	appUUID, err := uuid.Parse(req.ApplicationID)
	if err != nil {
		return nil, widgetTypes.ErrWidgetNotFound
	}

	// 3. Database operation via sqlc
	record, err := s.repo.CreateWidget(ctx, core.CreateWidgetParams{
		ApplicationID: appUUID,
		UserID:        userID,
		Name:          req.Name,
		TargetUrl:     req.TargetURL,
	})
	if err != nil {
		return nil, err
	}

	// 4. Return safe public DTO
	return &widgetTypes.WidgetResponse{
		ID:            record.ID,
		ApplicationID: record.ApplicationID,
		Name:          record.Name,
		TargetURL:     record.TargetUrl,
		CreatedAt:     record.CreatedAt,
	}, nil
}
```

---

### Step 3: Handler Implementation (`internal/handlers/<domain>/handler.go`)

Handlers translate HTTP to Service calls. Follow these rules:
1. Wrap incoming request bodies with `http.MaxBytesReader(w, r.Body, 1024*1024)` (1MB) to protect against memory exhaustion.
2. Read route path parameters using `r.PathValue("<name>")` (Go 1.22+).
3. Switch over service sentinel errors using `errors.Is(err, ...)` to return exact HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`).
4. Never return unformatted errors; use `response.Fail` and `response.Success`.

```go
package widget

import (
	"encoding/json"
	"errors"
	"net/http"

	widgetTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/widget"
	"github.com/ShivamIT23/TrueHook/backend/packages/common/response"
)

type Handler struct {
	service widgetTypes.Service
}

func NewHandler(service widgetTypes.Service) *Handler {
	return &Handler{service: service}
}

// CreateWidgetHandler handles POST /api/v1/application/{application_id}/widget
func (h *Handler) CreateWidgetHandler(w http.ResponseWriter, r *http.Request) {
	appID := r.PathValue("application_id")
	if appID == "" {
		response.Fail(w, http.StatusBadRequest, "application_id is required", nil, "INVALID_APPLICATION_ID")
		return
	}

	// 1MB request body limit
	r.Body = http.MaxBytesReader(w, r.Body, 1024*1024)

	var req widgetTypes.CreateWidgetRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		response.Fail(w, http.StatusBadRequest, "Invalid request payload", err.Error(), "INVALID_REQUEST_BODY")
		return
	}
	req.ApplicationID = appID

	res, err := h.service.CreateWidget(r.Context(), req)
	if err != nil {
		switch {
		case errors.Is(err, widgetTypes.ErrNotAuthorized):
			response.Fail(w, http.StatusUnauthorized, "Not authorized", nil, "UNAUTHORIZED")
		case errors.Is(err, widgetTypes.ErrInvalidWidgetName), errors.Is(err, widgetTypes.ErrInvalidTargetURL):
			response.Fail(w, http.StatusBadRequest, err.Error(), nil, "VALIDATION_FAILED")
		case errors.Is(err, widgetTypes.ErrWidgetAlreadyExists):
			response.Fail(w, http.StatusConflict, err.Error(), nil, "CONFLICT")
		default:
			response.Fail(w, http.StatusInternalServerError, "Internal server error", err.Error(), "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusCreated, "Widget created successfully", res)
}
```

---

### Step 4: Route Declarations (`internal/routes/<domain>/routes.go`)

Declare routes using Go 1.22 standard path-value pattern matching:

```go
package widget

import (
	"net/http"

	handlers "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/widget"
	TrueHookMiddleware "github.com/ShivamIT23/TrueHook/backend/api/internal/middleware"
)

func WidgetRoutes(mux *http.ServeMux, handler *handlers.Handler, jwtSecret string) {
	if handler == nil {
		return
	}

	auth := TrueHookMiddleware.RequireAuth(jwtSecret)

	// Versioned routes
	mux.Handle("POST /api/v1/application/{application_id}/widget", auth(http.HandlerFunc(handler.CreateWidgetHandler)))
	mux.Handle("GET /api/v1/application/{application_id}/widget/{widget_id}", auth(http.HandlerFunc(handler.GetWidgetHandler)))
	mux.Handle("GET /api/v1/application/{application_id}/widget", auth(http.HandlerFunc(handler.ListWidgetsHandler)))
	mux.Handle("DELETE /api/v1/application/{application_id}/widget/{widget_id}", auth(http.HandlerFunc(handler.DeleteWidgetHandler)))
}
```

---

### Step 5: Route Assembly (`internal/server/routes.go`)

Register the new handler and routes in `RouterConfig` and `NewRouter`:

```go
// 1. Add to RouterConfig struct
type RouterConfig struct {
    ...
    WidgetHandler *widgetHandler.Handler
}

// 2. Wire inside NewRouter(cfg RouterConfig) *http.ServeMux
widgetRoutes.WidgetRoutes(mux, cfg.WidgetHandler, jwt_secret)
```

---

### Step 6: Application Wiring (`cmd/api/main.go`)

Instantiate the service, handler, and inject them into `server.NewRouter`:

```go
// Service instantiation
widgetSvc := widgetService.NewService(queries)

// Handler instantiation
widgetHdl := widgetHandler.NewHandler(widgetSvc)

// Router assembly
router := server.NewRouter(server.RouterConfig{
    ...
    WidgetHandler: widgetHdl,
})

// HTTP Server construction and startup
srv := server.New(cfg, router)
if err := srv.Start(); err != nil {
    log.Fatalf("Server terminated with error: %v", err)
}
```

---

## 4. Standard Response Envelope Specification

All endpoints must use `github.com/ShivamIT23/TrueHook/backend/packages/common/response`:

| Function | Signature | Use Case |
| :--- | :--- | :--- |
| `response.Success` | `(w, statusCode, message, data)` | Standard `200 OK`, `201 Created`, `202 Accepted` |
| `response.Fail` | `(w, statusCode, message, detail, code)` | Client errors (`400`, `401`, `403`, `404`, `409`) and `500` |
| `response.WriteJSON` | `(w, statusCode, payload)` | Custom low-level JSON writing |

HTTP Status Code Mapping Convention:
- `200 OK`: Successful read, update, or general retrieval.
- `201 Created`: Successful resource creation (`CreateEndpoint`, `CreateApplication`).
- `202 Accepted`: Asynchronous task scheduled (`PublishEvent`).
- `400 Bad Request`: JSON syntax error, missing required parameter, format validation failed.
- `401 Unauthorized`: Missing or invalid JWT Bearer token / API Key.
- `403 Forbidden`: Authenticated, but lacks ownership of the requested resource.
- `404 Not Found`: Resource does not exist for the authenticated tenant.
- `409 Conflict`: Unique constraint violation (e.g. duplicate name or URL).
- `429 Too Many Requests`: Rate limit or credit exhaustion.
- `500 Internal Server Error`: Unhandled database error or unexpected panic.

---

## 5. Middleware Chain & Execution Order

Global middleware is applied in `internal/server/server.go`:
```
Incoming Request
  │
  ▼
[Logger]        (Records method, path, response status, duration in ms)
  │
  ▼
[Recovery]      (Recovers from unexpected panics, logs stack, returns 500 JSON)
  │
  ▼
[CORS]          (Validates Origin header against cfg.AllowedOrigins, handles OPTIONS preflight)
  │
  ▼
[RequireAuth]   (Route-specific: extracts Bearer JWT, validates signature, injects UserID)
  │
  ▼
[Handler]       (Domain controller execution)
```

Context Helper Functions (from `internal/middleware`):
- `GetUserID(ctx context.Context) (uuid.UUID, bool)`
- `GetEmail(ctx context.Context) (string, bool)`
- `GetRole(ctx context.Context) (string, bool)`

---

## 6. Testing Standard: Table-Driven Unit Tests

Every handler and service must include unit tests. Handlers are tested using mock services without database dependencies.

```go
package widget_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	widgetHandler "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/widget"
	widgetTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/widget"
	"github.com/google/uuid"
)

type mockWidgetService struct {
	createWidgetFunc func(ctx context.Context, req widgetTypes.CreateWidgetRequest) (*widgetTypes.WidgetResponse, error)
}

func (m *mockWidgetService) CreateWidget(ctx context.Context, req widgetTypes.CreateWidgetRequest) (*widgetTypes.WidgetResponse, error) {
	if m.createWidgetFunc != nil {
		return m.createWidgetFunc(ctx, req)
	}
	return nil, nil
}
func (m *mockWidgetService) GetWidget(ctx context.Context, id string) (*widgetTypes.WidgetResponse, error) { return nil, nil }
func (m *mockWidgetService) ListWidgets(ctx context.Context, appID string) (*widgetTypes.WidgetListResponse, error) { return nil, nil }
func (m *mockWidgetService) DeleteWidget(ctx context.Context, id string) error { return nil }

func TestCreateWidgetHandler_Success(t *testing.T) {
	expectedID := uuid.New()
	mockSvc := &mockWidgetService{
		createWidgetFunc: func(ctx context.Context, req widgetTypes.CreateWidgetRequest) (*widgetTypes.WidgetResponse, error) {
			return &widgetTypes.WidgetResponse{
				ID:   expectedID,
				Name: req.Name,
			}, nil
		},
	}

	h := widgetHandler.NewHandler(mockSvc)

	body, _ := json.Marshal(widgetTypes.CreateWidgetRequest{Name: "Webhook Widget", TargetURL: "https://example.com"})
	req := httptest.NewRequest(http.MethodPost, "/api/v1/application/app_123/widget", bytes.NewReader(body))
	req.SetPathValue("application_id", "app_123")
	w := httptest.NewRecorder()

	h.CreateWidgetHandler(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201, got %d. Body: %s", w.Code, w.Body.String())
	}
}
```

---

## 7. Rules Checklist for AI Agents & Engineers

When adding a new feature or scaffolding a backend:
- [ ] Created `internal/types/<domain>/type.go` with `Service` interface, DTOs, and sentinel errors.
- [ ] Created `internal/service/<domain>/service.go` implementing `types.<domain>.Service`.
- [ ] Created `internal/handlers/<domain>/handler.go` depending only on `types.<domain>.Service`.
- [ ] Limited request body with `http.MaxBytesReader(w, r.Body, 1024*1024)`.
- [ ] Used `r.PathValue("<param>")` for Go 1.22+ path parameters.
- [ ] Mapped sentinel errors to HTTP status codes with `response.Fail(...)`.
- [ ] Created `internal/routes/<domain>/routes.go` and mounted on `*http.ServeMux`.
- [ ] Registered domain handler in `internal/server/routes.go` (`RouterConfig`).
- [ ] Instantiated service & handler in `cmd/api/main.go`.
- [ ] Added unit tests (`handler_test.go` and `service_test.go`).
- [ ] Verified build with `go build -C backend/api -o ./tmp/main ./cmd/api`.
