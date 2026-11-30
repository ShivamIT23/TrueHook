package openapi

import (
	"context"
	"net/http"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humago"

	apiTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/api"
	appTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/application"
	authTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/auth"
	deliveryTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/delivery"
	endpointTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/endpoint"
	eventTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/event"
	eventTypeTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/event-type"
)

// Envelope wraps standard TrueHook JSON responses for OpenAPI documentation.
type Envelope[T any] struct {
	Status  bool   `json:"status" example:"true" doc:"Whether the request succeeded."`
	Message string `json:"message" example:"Operation completed successfully" doc:"Human-readable status message."`
	Data    T      `json:"data"`
	Error   any    `json:"error,omitempty" doc:"Error details when status is false."`
}

// NewSpec builds the code-first Huma OpenAPI 3.1 specification for TrueHook
// and mounts /openapi.json and /openapi.yaml onto the provided http.ServeMux.
func NewSpec(mux *http.ServeMux) huma.API {
	specMux := http.NewServeMux()

	cfg := huma.DefaultConfig("TrueHook API", "1.0.0")
	cfg.Info.Description = "Reliable webhook delivery infrastructure for developers. Manage applications, event types, endpoints, publish events with idempotency, and inspect delivery attempts."
	cfg.Info.Contact = &huma.Contact{
		Name:  "TrueHook Engineering",
		Email: "support@truehook.dev",
	}
	cfg.Servers = []*huma.Server{
		{URL: "http://localhost:5000", Description: "Local Development"},
		{URL: "https://api.truehook.dev", Description: "Production"},
	}
	cfg.OpenAPIPath = "/openapi"
	cfg.DocsPath = ""
	cfg.Components.SecuritySchemes = map[string]*huma.SecurityScheme{
		"bearerAuth": {
			Type:         "http",
			Scheme:       "bearer",
			BearerFormat: "JWT",
			Description:  "User session JWT or th_live_... API key via Authorization: Bearer <token>",
		},
		"apiKeyAuth": {
			Type:        "apiKey",
			In:          "header",
			Name:        "X-API-Key",
			Description: "Server-to-server API key (th_live_...) generated in the Developer API dashboard.",
		},
	}

	api := humago.New(specMux, cfg)
	registerOperations(api)

	if mux != nil {
		mux.Handle("GET /openapi.json", specMux)
		mux.Handle("GET /openapi.yaml", specMux)
		mux.Handle("GET /openapi-3.0.json", specMux)
	}

	return api
}

func noop[I, O any]() func(context.Context, *I) (*O, error) {
	return func(context.Context, *I) (*O, error) {
		return nil, nil
	}
}

func registerOperations(api huma.API) {
	jwtSecurity := []map[string][]string{{"bearerAuth": {}}}
	dualSecurity := []map[string][]string{{"apiKeyAuth": {}}, {"bearerAuth": {}}}

	// --- Health ---
	huma.Register(api, huma.Operation{
		OperationID: "get-health",
		Method:      http.MethodGet,
		Path:        "/healthz",
		Summary:     "Readiness & dependency health check",
		Description: "Checks PostgreSQL connection pool and NATS JetStream connectivity.",
		Tags:        []string{"Health"},
	}, noop[struct{}, struct{ Body Envelope[map[string]string] }]())

	// --- Authentication ---
	huma.Register(api, huma.Operation{
		OperationID: "auth-signup",
		Method:      http.MethodPost,
		Path:        "/api/v1/auth/signup",
		Summary:     "Register a new user account",
		Tags:        []string{"Authentication"},
	}, noop[struct{ Body authTypes.SignUpRequest }, struct{ Body Envelope[authTypes.AuthResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "auth-signin",
		Method:      http.MethodPost,
		Path:        "/api/v1/auth/signin",
		Summary:     "Sign in and obtain a JWT token",
		Tags:        []string{"Authentication"},
	}, noop[struct{ Body authTypes.SignInRequest }, struct{ Body Envelope[authTypes.AuthResponse] }]())

	// --- API Keys ---
	huma.Register(api, huma.Operation{
		OperationID: "list-api-keys",
		Method:      http.MethodGet,
		Path:        "/api/v1/api",
		Summary:     "List API keys",
		Description: "Lists all API keys belonging to the authenticated user.",
		Tags:        []string{"API Keys"},
		Security:    jwtSecurity,
	}, noop[struct{}, struct{ Body Envelope[apiTypes.APIListResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID:   "create-api-key",
		Method:        http.MethodPost,
		Path:          "/api/v1/api",
		Summary:       "Generate a new API key",
		Description:   "Creates a new th_live_... API key for server-to-server authentication.",
		Tags:          []string{"API Keys"},
		Security:      jwtSecurity,
		DefaultStatus: http.StatusCreated,
	}, noop[struct{ Body apiTypes.CreateAPIRequest }, struct{ Body Envelope[apiTypes.APIResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "regenerate-api-key",
		Method:      http.MethodPost,
		Path:        "/api/v1/api/{id}/regenerate",
		Summary:     "Regenerate an API key",
		Description: "Rotates the secret value of an existing API key.",
		Tags:        []string{"API Keys"},
		Security:    jwtSecurity,
	}, noop[struct {
		ID   string `path:"id" doc:"API key record UUID"`
		Body apiTypes.RegenerateKeyRequest
	}, struct{ Body Envelope[apiTypes.APIResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "delete-api-key",
		Method:      http.MethodDelete,
		Path:        "/api/v1/api/{id}",
		Summary:     "Revoke and delete an API key",
		Tags:        []string{"API Keys"},
		Security:    jwtSecurity,
	}, noop[struct {
		ID string `path:"id" doc:"API key record UUID"`
	}, struct{ Body Envelope[apiTypes.APIResponse] }]())

	// --- Applications ---
	huma.Register(api, huma.Operation{
		OperationID: "list-applications",
		Method:      http.MethodGet,
		Path:        "/api/v1/application",
		Summary:     "List applications",
		Tags:        []string{"Applications"},
		Security:    jwtSecurity,
	}, noop[struct{}, struct{ Body Envelope[appTypes.ApplicationsResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID:   "create-application",
		Method:        http.MethodPost,
		Path:          "/api/v1/application/create",
		Summary:       "Create an application",
		Tags:          []string{"Applications"},
		Security:      jwtSecurity,
		DefaultStatus: http.StatusCreated,
	}, noop[struct{ Body appTypes.CreateApplicationRequest }, struct{ Body Envelope[appTypes.ApplicationResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "get-application",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{id}",
		Summary:     "Get an application by ID",
		Tags:        []string{"Applications"},
		Security:    jwtSecurity,
	}, noop[struct {
		ID string `path:"id" doc:"Application UUID"`
	}, struct{ Body Envelope[appTypes.ApplicationResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "update-application",
		Method:      http.MethodPut,
		Path:        "/api/v1/application/{id}",
		Summary:     "Update an application",
		Tags:        []string{"Applications"},
		Security:    jwtSecurity,
	}, noop[struct {
		ID   string `path:"id" doc:"Application UUID"`
		Body appTypes.UpdateApplicationRequest
	}, struct{ Body Envelope[appTypes.ApplicationResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "delete-application",
		Method:      http.MethodDelete,
		Path:        "/api/v1/application/{id}",
		Summary:     "Delete an application",
		Tags:        []string{"Applications"},
		Security:    jwtSecurity,
	}, noop[struct {
		ID string `path:"id" doc:"Application UUID"`
	}, struct{ Body Envelope[appTypes.ApplicationResponse] }]())

	// --- Event Types ---
	huma.Register(api, huma.Operation{
		OperationID: "list-event-types",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/event-type",
		Summary:     "List event types",
		Tags:        []string{"Event Types"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
	}, struct{ Body Envelope[eventTypeTypes.EventTypesResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID:   "create-event-type",
		Method:        http.MethodPost,
		Path:          "/api/v1/application/{application_id}/event-type/create",
		Summary:       "Create an event type",
		Tags:          []string{"Event Types"},
		Security:      jwtSecurity,
		DefaultStatus: http.StatusCreated,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		Body          eventTypeTypes.CreateEventTypeRequest
	}, struct{ Body Envelope[eventTypeTypes.EventTypeResponse] }]())

	// --- Endpoints ---
	huma.Register(api, huma.Operation{
		OperationID: "list-endpoints",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/endpoint",
		Summary:     "List webhook endpoints",
		Tags:        []string{"Endpoints"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
	}, struct{ Body Envelope[endpointTypes.EndpointsResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID:   "create-endpoint",
		Method:        http.MethodPost,
		Path:          "/api/v1/application/{application_id}/endpoint/create",
		Summary:       "Register a webhook endpoint",
		Description:   "Registers a customer webhook URL with SSRF validation and generates an HMAC-SHA256 signing secret.",
		Tags:          []string{"Endpoints"},
		Security:      jwtSecurity,
		DefaultStatus: http.StatusCreated,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		Body          endpointTypes.CreateEndpointRequest
	}, struct{ Body Envelope[endpointTypes.EndpointResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "update-endpoint",
		Method:      http.MethodPut,
		Path:        "/api/v1/application/{application_id}/endpoint/{endpoint_id}",
		Summary:     "Update a webhook endpoint",
		Tags:        []string{"Endpoints"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		EndpointID    string `path:"endpoint_id" doc:"Endpoint UUID"`
		Body          endpointTypes.UpdateEndpointRequest
	}, struct{ Body Envelope[endpointTypes.EndpointResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "rotate-endpoint-secret",
		Method:      http.MethodPost,
		Path:        "/api/v1/application/{application_id}/endpoint/{endpoint_id}/rotate-secret",
		Summary:     "Rotate endpoint signing secret",
		Tags:        []string{"Endpoints"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		EndpointID    string `path:"endpoint_id" doc:"Endpoint UUID"`
	}, struct{ Body Envelope[endpointTypes.EndpointResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "delete-endpoint",
		Method:      http.MethodDelete,
		Path:        "/api/v1/application/{application_id}/endpoint/{endpoint_id}",
		Summary:     "Delete a webhook endpoint",
		Tags:        []string{"Endpoints"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		EndpointID    string `path:"endpoint_id" doc:"Endpoint UUID"`
	}, struct{ Body Envelope[endpointTypes.EndpointResponse] }]())

	// --- Events (Dual Auth: API Key or JWT) ---
	huma.Register(api, huma.Operation{
		OperationID:   "publish-event",
		Method:        http.MethodPost,
		Path:          "/api/v1/application/{application_id}/events",
		Summary:       "Publish a webhook event",
		Description:   "Publishes an event to all enabled endpoints subscribed to the event type. Supports Idempotency-Key header for safe retries.",
		Tags:          []string{"Events"},
		Security:      dualSecurity,
		DefaultStatus: http.StatusCreated,
	}, noop[struct {
		ApplicationID  string `path:"application_id" doc:"Application UUID"`
		IdempotencyKey string `header:"Idempotency-Key" doc:"Optional idempotency key to prevent duplicate event publishing."`
		Body           eventTypes.PublishEventRequest
	}, struct{ Body Envelope[eventTypes.EventDetailResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "list-events",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/events",
		Summary:     "List published events",
		Tags:        []string{"Events"},
		Security:    dualSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		Limit         int32  `query:"limit" default:"20" doc:"Maximum number of events to return"`
		Offset        int32  `query:"offset" default:"0" doc:"Pagination offset"`
	}, struct{ Body Envelope[eventTypes.EventsListResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "get-event",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/events/{event_id}",
		Summary:     "Get event details",
		Tags:        []string{"Events"},
		Security:    dualSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		EventID       string `path:"event_id" doc:"Event UUID"`
	}, struct{ Body Envelope[eventTypes.EventDetailResponse] }]())

	// --- Deliveries & Attempts ---
	huma.Register(api, huma.Operation{
		OperationID: "list-deliveries",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/deliveries",
		Summary:     "List webhook deliveries",
		Tags:        []string{"Deliveries"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		Limit         int32  `query:"limit" default:"20"`
		Offset        int32  `query:"offset" default:"0"`
		EndpointID    string `query:"endpoint_id" doc:"Filter by endpoint UUID"`
		EventID       string `query:"event_id" doc:"Filter by event UUID"`
	}, struct{ Body Envelope[deliveryTypes.DeliveriesListResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "get-delivery",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/deliveries/{delivery_id}",
		Summary:     "Get delivery details and attempt logs",
		Tags:        []string{"Deliveries"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		DeliveryID    string `path:"delivery_id" doc:"Delivery UUID"`
	}, struct{ Body Envelope[deliveryTypes.DeliveryDetailResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "replay-delivery",
		Method:      http.MethodPost,
		Path:        "/api/v1/application/{application_id}/deliveries/{delivery_id}/replay",
		Summary:     "Replay a delivery",
		Description: "Re-enqueues a delivery to NATS JetStream using the original event ID and payload.",
		Tags:        []string{"Deliveries"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		DeliveryID    string `path:"delivery_id" doc:"Delivery UUID"`
	}, struct{ Body Envelope[deliveryTypes.DeliveryDetailResponse] }]())

	huma.Register(api, huma.Operation{
		OperationID: "list-delivery-attempts",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/deliveries/{delivery_id}/attempts",
		Summary:     "List HTTP attempts for a delivery",
		Tags:        []string{"Deliveries"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
		DeliveryID    string `path:"delivery_id" doc:"Delivery UUID"`
	}, struct{ Body Envelope[[]deliveryTypes.DeliveryAttemptItem] }]())

	huma.Register(api, huma.Operation{
		OperationID: "get-application-stats",
		Method:      http.MethodGet,
		Path:        "/api/v1/application/{application_id}/stats",
		Summary:     "Get application delivery statistics",
		Tags:        []string{"Deliveries"},
		Security:    jwtSecurity,
	}, noop[struct {
		ApplicationID string `path:"application_id" doc:"Application UUID"`
	}, struct{ Body Envelope[deliveryTypes.DeliveryStatsResponse] }]())
}
