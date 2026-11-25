package admin

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"github.com/google/uuid"
)

type Service interface {
	SignIn(ctx context.Context, req SignInRequest) (*AuthResponse, error)
	GetAllUsers(ctx context.Context) (*UsersResponse, error)
	GetUser(ctx context.Context, req *http.Request) (*UserResponse, error)
	GetStats(ctx context.Context) (*SystemStatsResponse, error)
	GetAllApplications(ctx context.Context) ([]AdminApplicationResponse, error)
	GetApplicationDashboard(ctx context.Context, idStr string) (*AdminApplicationDashboardResponse, error)
	GetAllEndpoints(ctx context.Context) ([]AdminEndpointResponse, error)
	GetAllEvents(ctx context.Context, limit int, offset int) ([]AdminEventResponse, error)
	GetEvent(ctx context.Context, idStr string) (*AdminEventDetailResponse, error)
	GetAllDeliveries(ctx context.Context, status string, limit int, offset int) ([]AdminDeliveryResponse, error)
	GetDelivery(ctx context.Context, idStr string) (*AdminDeliveryDetailResponse, error)
	GetAllEventTypes(ctx context.Context) ([]AdminEventTypeResponse, error)
}

type Handler struct {
	service Service
}

// AdminResponse is the safe public representation of an Admin.
type AdminResponse struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"created_at"`
}

// AuthResponse defines the payload returned upon successful admin signin.
type AuthResponse struct {
	Admin AdminResponse `json:"admin"`
	Token string        `json:"token"`
}

// SignInRequest defines the expected payload for admin authentication.
type SignInRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// SystemStatsResponse defines high-level telemetry metrics across the entire platform.
type SystemStatsResponse struct {
	TotalUsers           int64             `json:"total_users"`
	TotalApplications    int64             `json:"total_applications"`
	TotalEndpoints       int64             `json:"total_endpoints"`
	ActiveEndpoints      int64             `json:"active_endpoints"`
	DisabledEndpoints    int64             `json:"disabled_endpoints"`
	TotalEvents          int64             `json:"total_events"`
	TotalDeliveries      int64             `json:"total_deliveries"`
	SuccessfulDeliveries int64             `json:"successful_deliveries"`
	FailedDeliveries     int64             `json:"failed_deliveries"`
	RetryingDeliveries   int64             `json:"retrying_deliveries"`
	PendingDeliveries    int64             `json:"pending_deliveries"`
	DeliverySuccessRate  float64           `json:"delivery_success_rate"`
	AvgLatencyMs         float64           `json:"avg_latency_ms"`
	SystemHealth         map[string]string `json:"system_health"`
	GeneratedAt          time.Time         `json:"generated_at"`
}

// AdminApplicationResponse represents an application with owner metadata and entity counts.
type AdminApplicationResponse struct {
	ID              uuid.UUID `json:"id"`
	UserID          uuid.UUID `json:"user_id"`
	UserName        string    `json:"user_name"`
	UserEmail       string    `json:"user_email"`
	Name            string    `json:"name"`
	Description     string    `json:"description"`
	LogoUrl         string    `json:"logo_url"`
	CreatedAt       time.Time `json:"created_at"`
	EndpointsCount  int64     `json:"endpoints_count"`
	EventsCount     int64     `json:"events_count"`
	DeliveriesCount int64     `json:"deliveries_count"`
}

// AdminEndpointResponse represents a registered webhook endpoint across any application.
type AdminEndpointResponse struct {
	ID                   uuid.UUID `json:"id"`
	ApplicationID        uuid.UUID `json:"application_id"`
	ApplicationName      string    `json:"application_name"`
	UserEmail            string    `json:"user_email"`
	Url                  string    `json:"url"`
	Enabled              bool      `json:"enabled"`
	CreatedAt            time.Time `json:"created_at"`
	SubscribedEventTypes []string  `json:"subscribed_event_types"`
}

// AdminEventResponse represents an emitted webhook event across any application.
type AdminEventResponse struct {
	ID              uuid.UUID       `json:"id"`
	ApplicationID   uuid.UUID       `json:"application_id"`
	ApplicationName string          `json:"application_name"`
	UserEmail       string          `json:"user_email"`
	EventTypeID     uuid.UUID       `json:"event_type_id"`
	EventTypeName   string          `json:"event_type_name"`
	Payload         json.RawMessage `json:"payload"`
	CreatedAt       time.Time       `json:"created_at"`
	DeliveriesCount int64           `json:"deliveries_count"`
}

// AdminEventDetailResponse represents an event with its full target fanout delivery statuses.
type AdminEventDetailResponse struct {
	Event      AdminEventResponse      `json:"event"`
	Deliveries []AdminDeliveryResponse `json:"deliveries"`
}

// AdminDeliveryResponse represents an individual webhook delivery attempt pipeline.
type AdminDeliveryResponse struct {
	ID              uuid.UUID  `json:"id"`
	EventID         uuid.UUID  `json:"event_id"`
	EndpointID      uuid.UUID  `json:"endpoint_id"`
	ApplicationID   uuid.UUID  `json:"application_id"`
	ApplicationName string     `json:"application_name"`
	EndpointUrl     string     `json:"endpoint_url"`
	EventTypeName   string     `json:"event_type_name"`
	Status          string     `json:"status"`
	Attempts        int32      `json:"attempts"`
	NextAttemptAt   *time.Time `json:"next_attempt_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

// AdminDeliveryAttemptResponse represents a concrete HTTP attempt made during delivery.
type AdminDeliveryAttemptResponse struct {
	ID             uuid.UUID       `json:"id"`
	AttemptNumber  int32           `json:"attempt_number"`
	RequestHeaders json.RawMessage `json:"request_headers,omitempty"`
	ResponseStatus int32           `json:"response_status"`
	ResponseBody   string          `json:"response_body"`
	ErrorMessage   string          `json:"error_message"`
	DurationMs     int32           `json:"duration_ms"`
	CreatedAt      time.Time       `json:"created_at"`
}

// AdminDeliveryDetailResponse contains delivery telemetry, event payload, and attempt history.
type AdminDeliveryDetailResponse struct {
	Delivery     AdminDeliveryResponse          `json:"delivery"`
	EventPayload json.RawMessage                `json:"event_payload"`
	Attempts     []AdminDeliveryAttemptResponse `json:"attempts"`
}

// AdminEventTypeResponse represents a registered event type definition.
type AdminEventTypeResponse struct {
	ID              uuid.UUID `json:"id"`
	ApplicationID   uuid.UUID `json:"application_id"`
	ApplicationName string    `json:"application_name"`
	Name            string    `json:"name"`
	Description     string    `json:"description"`
	CreatedAt       time.Time `json:"created_at"`
}

// AdminApplicationDashboardResponse bundles full dashboard view for a specific application.
type AdminApplicationDashboardResponse struct {
	Application      AdminApplicationResponse `json:"application"`
	Stats            SystemStatsResponse      `json:"stats"`
	Endpoints        []AdminEndpointResponse  `json:"endpoints"`
	RecentEvents     []AdminEventResponse     `json:"recent_events"`
	RecentDeliveries []AdminDeliveryResponse  `json:"recent_deliveries"`
}

var (
	ErrAdminNotFound      = errors.New("admin not found")
	ErrInvalidEmail       = errors.New("a valid email address is required")
	ErrInvalidPassword    = errors.New("password is required")
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrNotAuthorized      = errors.New("not authorized to perform this action")
	ErrAdminOnly          = errors.New("admin privileges required")
	ErrNotFound           = errors.New("resource not found")
)
