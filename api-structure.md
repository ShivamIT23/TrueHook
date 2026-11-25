# TrueHook Backend Architecture & Directory Structure

This document provides a comprehensive reference of the TrueHook backend codebase located in `backend/`. It outlines the architectural design, directory hierarchy, responsibilities of every folder, and the request/event lifecycle.

---

## 1. High-Level Architecture

The TrueHook backend is built in **Go (1.23+)** as a multi-module workspace defined in [`backend/go.work`](file:///T:/Personal%20(Working)/TrueHook/backend/go.work). It is split into three primary sub-systems:

```
                              ┌────────────────────────────────────────┐
                              │            backend/go.work             │
                              └──────────────────┬─────────────────────┘
                                                 │
            ┌────────────────────────────────────┼────────────────────────────────────┐
            ▼                                    ▼                                    ▼
┌───────────────────────┐            ┌───────────────────────┐            ┌───────────────────────┐
│     backend/api       │            │   backend/packages    │            │    backend/worker     │
│   (REST API Server)   │            │   (Shared Packages)   │            │   (Delivery Engine)   │
│                       │            │                       │            │                       │
│ • Public REST API     │◄───────────┤ • Database (sqlc)     ├───────────►│ • JetStream Consumer │
│ • Customer Dashboard  │            │ • NATS JetStream      │            │ • HTTP Attempt Runner │
│ • Operator Console    │            │ • Common Responses    │            │ • SSRF Protection     │
│ • Event Ingestion     │            │ • Error Envelopes     │            │ • Exponential Backoff │
└───────────────────────┘            └───────────────────────┘            └───────────────────────┘
```

1. **`backend/api/`**: The HTTP API server exposing public developer APIs, customer workspace endpoints, and internal admin routes.
2. **`backend/packages/`**: Shared internal libraries imported by both `api` and `worker` (database access, NATS client, standard response wrappers, and domain errors).
3. **`backend/worker/`**: The asynchronous webhook delivery worker consuming events from NATS JetStream and dispatching signed HTTP requests to customer endpoints with retries.

---

## 2. Complete Directory Tree

```
backend/
├── go.work                          # Go multi-module workspace definition
├── go.work.sum                      # Checksums for workspace dependencies
├── Agents.md                        # AI agent instructions for backend code
├── middleware.md                    # Reference for context extraction and auth middleware
│
├── api/                             # REST API service module
│   ├── go.mod                       # API module dependencies
│   ├── go.sum                       # API module checksums
│   │
│   ├── cmd/
│   │   └── api/
│   │       └── main.go              # Application entrypoint: loads config, connects DB/NATS, starts HTTP server
│   │
│   └── internal/
│       ├── config/                  # Environment variable parsing and server config
│       │   ├── config.go            # Config struct and LoadConfig() implementation
│       │   └── config_test.go       # Config unit tests
│       │
│       ├── lib/                     # Low-level utilities
│       │   └── jwt.go               # JWT creation, claim parsing, and validation
│       │
│       ├── middleware/              # HTTP middleware pipeline
│       │   └── middleware.go        # Logger, Recovery, CORS, RequireAuth, Context extraction helpers
│       │
│       ├── queue/                   # Internal queue publishing wrappers
│       │   └── queue.go             # Helper utilities for publishing messages to NATS
│       │
│       ├── server/                  # HTTP Server lifecycle and routing assembly
│       │   ├── server.go            # Production HTTP server with timeout safeguards and graceful shutdown
│       │   └── routes.go            # Master router assembly mounting all sub-domain routes onto http.ServeMux
│       │
│       ├── types/                   # Domain interfaces, DTOs, and sentinel errors
│       │   ├── admin/               # Operator console DTOs and Service interface
│       │   ├── api/                 # General API & health telemetry DTOs
│       │   ├── application/         # Application domain DTOs, filter params, Service interface
│       │   ├── auth/                # Auth request/response DTOs, JWT tokens, Service interface
│       │   ├── delivery/            # Delivery telemetry, attempt models, replay DTOs, Service interface
│       │   ├── endpoint/            # Webhook endpoint DTOs, secret encryption types, Service interface
│       │   ├── event/               # Event ingestion payload, publication models, Service interface
│       │   ├── event-type/          # Event Type schemas, registration DTOs, Service interface
│       │   └── user/                # User profile, password update DTOs, Service interface
│       │
│       ├── service/                 # Pure business logic layer (independent of HTTP)
│       │   ├── admin/               # Operator telemetry and tenant management logic
│       │   ├── api/                 # Status and fleet diagnostic queries
│       │   ├── application/         # Application CRUD, workspace ownership enforcement
│       │   ├── auth/                # Password hashing (bcrypt), token issuance, authentication checks
│       │   ├── delivery/            # Delivery inspection queries, retry scheduling
│       │   ├── endpoint/            # Endpoint validation, HMAC signing secret generation
│       │   ├── event/               # Event persistence, delivery fanout dispatch to NATS JetStream
│       │   ├── event-type/          # Schema registration and event type filtering logic
│       │   └── user/                # Account profile updates and credential management
│       │
│       ├── handlers/                # HTTP request handling and response mapping
│       │   ├── admin/               # Admin endpoints HTTP controller
│       │   ├── api/                 # API status controller
│       │   ├── application/         # Application HTTP controller
│       │   ├── auth/                # Auth (signin, signup, refresh) HTTP controller
│       │   ├── delivery/            # Delivery inspection and replay HTTP controller
│       │   ├── endpoint/            # Endpoint management HTTP controller
│       │   ├── event/               # Event publication HTTP controller
│       │   ├── event-type/          # Event type management HTTP controller
│       │   └── user/                # User profile HTTP controller
│       │
│       └── routes/                  # Route registrations and URL pattern bindings (Go 1.22+ mux)
│           ├── admin/               # Routes for /api/v1/admin/*
│           ├── api/                 # Routes for /api/v1/*
│           ├── application/         # Routes for /api/v1/application/*
│           ├── auth/                # Routes for /api/v1/auth/*
│           ├── delivery/            # Routes for /api/v1/delivery/*
│           ├── endpoint/            # Routes for /api/v1/endpoint/*
│           ├── event/               # Routes for /api/v1/event/*
│           ├── event-type/          # Routes for /api/v1/event-type/*
│           └── user/                # Routes for /api/v1/user/*
│
├── packages/                        # Shared Go libraries across services
│   ├── go.mod                       # Packages module dependencies
│   ├── go.sum                       # Packages module checksums
│   │
│   ├── common/                      # Common helpers and envelopes
│   │   ├── errors/                  # Standard application error types
│   │   │   └── errors.go            # AppError struct with error codes, messages, and detail fields
│   │   └── response/                # Standardized JSON response envelope
│   │       └── response.go          # Success(), Fail(), WriteJSON() helpers
│   │
│   ├── database/                    # Database connection pool and SQL persistence
│   │   ├── connection.go            # pgxpool connection management, health ping, auto-migrations
│   │   ├── connection_test.go       # Database connection tests
│   │   ├── schema.sql               # PostgreSQL tables, constraints, foreign keys, and indexes
│   │   ├── query.sql                # SQL queries consumed by sqlc compiler
│   │   ├── sqlc.yaml                # sqlc configuration file
│   │   └── core/                    # Auto-generated type-safe Go database client (sqlc)
│   │       ├── db.go                # DBTX interface and query executor
│   │       ├── models.go            # Strongly-typed database model structs
│   │       ├── query.sql.go         # Generated type-safe query methods
│   │       └── customPgType.go      # Custom PostgreSQL type adapters (UUIDs, JSONB, timestamps)
│   │
│   └── nats/                        # NATS messaging client
│       └── nats.go                  # NATS connection factory and JetStream context initialization
│
└── worker/                          # Webhook delivery consumer worker
    ├── go.mod                       # Worker module dependencies
    │
    ├── cmd/
    │   └── worker/
    │       └── main.go              # Worker entrypoint: initializes NATS JetStream consumer stream
    │
    └── internal/                    # Delivery pipeline subsystems
        ├── config/                  # Worker configuration (concurrency, timeouts, limits)
        ├── consumer/                # JetStream message subscriber and ack/nak handler
        ├── delivery/                # HTTP request dispatcher, HMAC-SHA256 signature, SSRF guard
        ├── retry/                   # Exponential backoff scheduling with jitter
        └── observability/           # Delivery attempt logging, latency measurement, and metrics
```

---

## 3. Directory Purpose & Functional Responsibilities

### 3.1 `backend/api/` — REST API Service

The `api/` service exposes all HTTP endpoints. It follows a strict **Clean Layered Architecture**:

```
[HTTP Request]
      │
      ▼
[internal/server]            Global middleware (Logger, Recovery, CORS)
      │
      ▼
[internal/routes/<domain>]   URL routing, HTTP method binding, RequireAuth middleware
      │
      ▼
[internal/handlers/<domain>] Decodes JSON, parses URL params, extracts User context
      │
      ▼
[internal/types/<domain>]    Defines the Service Interface (Decoupling & Testability)
      │
      ▼
[internal/service/<domain>]  Business logic, validation, DB transactions, NATS publishing
      │
      ▼
[packages/database & nats]   PostgreSQL queries (sqlc) and JetStream event emission
```

#### Detailed Sub-folder Descriptions:

| Folder | Package | Purpose |
|---|---|---|
| `api/cmd/api/` | `main` | Application bootstrap. Loads `.env`, establishes the PostgreSQL pool via `packages/database`, connects to NATS, instantiates all domain services and handlers, mounts routes via `server.NewRouter()`, and starts the HTTP server with graceful shutdown. |
| `api/internal/config/` | `config` | Configuration parser. Reads environment variables (`API_PORT`, `DATABASE_URL`, `NATS_URL`, `JWT_SECRET`, `ALLOWED_ORIGINS`) and exposes the singleton `AppConfig`. |
| `api/internal/lib/` | `lib` | Utility library for security and token processing. Contains `jwt.go` for signing and validating JWT tokens containing `user_id`, `email`, and `role`. |
| `api/internal/middleware/` | `server` | HTTP middleware components: `Logger` (logs method, path, status, latency), `Recovery` (catches panics and returns 500 JSON), `CORS` (headers & preflight), `RequireAuth` (bearer token validation), and `GetUserID()`, `GetEmail()`, `GetRole()` context accessors. |
| `api/internal/server/` | `server` | Assembles the root `http.ServeMux`. Houses `server.go` (HTTP server timeouts: 5s header, 15s read, 15s write, 60s idle, and SIGINT/SIGTERM listener) and `routes.go` (binds health checks `/` and `/healthz`, and mounts each domain's route registrar). |
| `api/internal/types/` | `types` | Domain contracts. Contains sub-packages for each domain. Houses DTO structs (`CreateRequest`, `Response`), sentinel domain errors (`ErrNotFound`, `ErrUnauthorized`), and the `Service` interface definition. **Handlers depend exclusively on interfaces in this package.** |
| `api/internal/service/` | `service` | Implementation of business logic. Each sub-package implements the `Service` interface from its corresponding `types/` package. Free of HTTP imports (`net/http`). Interacts with `packages/database/core` and `packages/nats`. |
| `api/internal/handlers/` | `handlers` | HTTP layer. Each sub-package handles HTTP requests for a specific domain: parses request bodies using bounded memory readers (`http.MaxBytesReader`), parses query/path parameters, calls the domain service, and formats output using `packages/common/response`. |
| `api/internal/routes/` | `routes` | Route registration. Binds handlers to URL patterns using Go 1.22+ method-based route patterns (`"POST /api/v1/endpoint"`) and applies `RequireAuth` middleware to protected endpoints. |

---

### 3.2 Domain Breakdown (`api/internal/`)

The API service is partitioned into 9 domain modules:

| Domain | Base Route | Description |
|---|---|---|
| **`auth`** | `/api/v1/auth` | User authentication, registration (`/signup`), credential verification (`/signin`), session token issuance, and password hashing using bcrypt. |
| **`user`** | `/api/v1/user` | Profile management, retrieving current user identity (`/me`), password updates, and account configuration. |
| **`application`** | `/api/v1/application` | Customer workspace and source application management. Creates, lists, updates, and deletes logical sources of webhook events. Enforces user/tenant isolation. |
| **`endpoint`** | `/api/v1/endpoint` | Destination webhook endpoints (`https://...`). Stores destination URLs, descriptions, event subscriptions, enabled/disabled status, and auto-generated HMAC-SHA256 signing secrets (`whsec_...`). |
| **`event-type`** | `/api/v1/event-type` | Event schemas and types (e.g. `user.created`, `invoice.paid`). Allows applications to categorize and filter webhooks sent to specific endpoints. |
| **`event`** | `/api/v1/event` | Event ingestion. Applications publish webhook payloads here (`POST /api/v1/event`). The service stores the event, identifies matching endpoints, and publishes delivery tasks to NATS JetStream. |
| **`delivery`** | `/api/v1/delivery` | Delivery telemetry and history. Inspects delivery attempts, HTTP status codes, latencies, response bodies, and provides manual replay triggers (`POST /api/v1/delivery/{id}/replay`). |
| **`admin`** | `/api/v1/admin` | Internal management console for TrueHook company operators. System health overview, cross-tenant statistics, and user management. Protected by admin role authorization. |
| **`api`** | `/api/v1` | General API health checks, version information, and platform status. |

---

### 3.3 `backend/packages/` — Shared Libraries

The `packages/` directory contains reusable Go packages shared between `api` and `worker`:

#### 1. `packages/common/`
- **`errors/`** (`apperrors`):
  - Provides `AppError` struct featuring `Message`, `Detail`, and `Code`.
  - Defines standard error codes (`INVALID_REQUEST_BODY`, `UNAUTHORIZED`, `NOT_FOUND`, `INTERNAL_ERROR`, `CONFLICT`).
- **`response/`** (`response`):
  - Enforces TrueHook's standardized JSON response envelope across all HTTP endpoints:
    ```go
    // Success Response
    response.Success(w, http.StatusOK, "Endpoint created", data)

    // Failure Response
    response.Fail(w, http.StatusBadRequest, "Invalid URL", err.Error(), "INVALID_URL")
    ```

#### 2. `packages/database/`
- **`connection.go`**:
  - Connects to PostgreSQL using `jackc/pgx/v5/pgxpool`.
  - Configures connection pool limits, connection lifetime, and ping verification.
  - Automatically executes database migrations (`schema.sql`) on startup.
- **`schema.sql`**:
  - Authoritative PostgreSQL schema definition. Defines core domain tables:
    - `users`: User accounts, emails, password hashes, roles.
    - `applications`: Workspaces owned by users.
    - `endpoints`: Registered webhook receiver URLs with encrypted HMAC secrets.
    - `event_types`: Subscribed event categorizations.
    - `events`: Published event records with JSONB payloads.
    - `deliveries`: Delivery instances linking an event to a target endpoint.
    - `attempts`: Individual HTTP attempts recording status code, duration, response body, and error details.
- **`query.sql`**:
  - Raw SQL queries with sqlc annotations (e.g., `-- name: CreateApplication :one`).
- **`core/`** (`core`):
  - Auto-generated type-safe Go database client generated by `sqlc`.
  - Exposes queries (`core.New(pool)`), eliminating manual SQL string formatting and providing compile-time type safety.

#### 3. `packages/nats/`
- **`nats.go`**:
  - Establishes connection to the NATS cluster (`nats.Connect`).
  - Initializes the JetStream context (`jetstream.New(nc)`) for durable, at-least-once message queuing.

---

### 3.4 `backend/worker/` — Webhook Delivery Engine

The `worker/` service is a standalone background consumer designed for reliable, scalable HTTP webhook delivery:

- **`cmd/worker/main.go`**:
  - Worker entrypoint.
  - Connects to NATS JetStream and asserts the durable file-storage stream `WEBHOOK_DELIVERIES` on subject `webhooks.deliver`.
- **`internal/config/`**:
  - Concurrency limits, request timeouts, maximum retry count, and backoff settings.
- **`internal/consumer/`**:
  - JetStream consumer pulling delivery jobs from the stream.
  - Acknowledges (`Ack()`) successful deliveries or negative-acknowledges (`NakWithDelay()`) for retryable failures.
- **`internal/delivery/`**:
  - HTTP Dispatcher: executes HTTP `POST` requests with webhook payloads.
  - **SSRF Protection**: Custom dialer blocking requests to loopback (`127.0.0.1`), private RFC1918 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local, and cloud metadata (`169.254.169.254`). Re-validates DNS on every connection.
  - **Signature Generation**: Signs requests using HMAC-SHA256 with the endpoint's secret and appends timestamp headers (`TrueHook-Signature: t=...,v1=...`).
  - **Attempt Recording**: Captures response status, headers, bounded response body, and execution latency.
- **`internal/retry/`**:
  - Calculates exponential backoff with jitter to prevent synchronized retry storms:
    $$\text{Delay} = \min(\text{base} \times 2^{\text{attempt}}, \text{max}) + \text{jitter}$$
- **`internal/observability/`**:
  - Logs structured attempt outcomes, duration, and delivery state transitions.

---

## 4. End-to-End Data & Event Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer App
    participant API as backend/api
    participant DB as PostgreSQL
    participant NATS as NATS JetStream
    participant Worker as backend/worker
    actor Endpoint as Customer Webhook URL

    Client->>API: POST /api/v1/event (publish event)
    Note over API: Auth verification & JSON payload validation
    API->>DB: Store Event record in database
    API->>DB: Query subscribed endpoints for event_type
    loop For each matching endpoint
        API->>DB: Insert Delivery record (status: pending)
        API->>NATS: Publish delivery job to webhooks.deliver
    end
    API-->>Client: 202 Accepted (event_id, deliveries_count)

    Note over NATS,Worker: Asynchronous JetStream Event Processing
    Worker->>NATS: Pull delivery message
    Worker->>DB: Read Endpoint URL & Signing Secret
    Note over Worker: SSRF check & HMAC-SHA256 signature generation
    Worker->>Endpoint: POST Webhook Payload with signature headers
    alt Successful HTTP 2xx Response
        Endpoint-->>Worker: 200 OK
        Worker->>DB: Insert Attempt record (status: 200, duration)
        Worker->>DB: Update Delivery status = success
        Worker->>NATS: Message Ack()
    else Temporary Failure (e.g. 500, Timeout, Rate-limit)
        Endpoint-->>Worker: 500 Internal Error / Timeout
        Worker->>DB: Insert Attempt record (status: 500, error)
        Worker->>DB: Update Delivery next_attempt_at (exponential backoff + jitter)
        Worker->>NATS: Message NakWithDelay()
    end
```

---

## 5. Development & Execution Commands

Run these commands from the repository root:

```bash
# Run API server locally
cd backend/api && go run cmd/api/main.go

# Run Delivery Worker locally
cd backend/worker && go run cmd/worker/main.go

# Run all backend unit tests across workspace
cd backend && go test ./...

# Regenerate sqlc database models and queries (from backend/packages/database)
cd backend/packages/database && sqlc generate
```
