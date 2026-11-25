package admin

import (
	"net/http"

	handlers "github.com/ShivamIT23/TrueHook/backend/api/internal/handlers/admin"
	TrueHookMiddleware "github.com/ShivamIT23/TrueHook/backend/api/internal/middleware"
)

// AdminRoutes registers all admin module HTTP endpoints.
func AdminRoutes(mux *http.ServeMux, handler *handlers.Handler, jwtSecret string) {
	if handler == nil {
		return
	}

	// 1. Primary Public Admin Auth Routes
	mux.HandleFunc("POST /api/v1/admin/signin", handler.SignInHandler)
	mux.HandleFunc("POST /admin/signin", handler.SignInHandler)

	// 2. Protected Admin User Management Routes
	UserRoutes(mux, handler, jwtSecret)

	// 3. Protected Fleet Telemetry & Management Routes
	auth := TrueHookMiddleware.RequireAuth(jwtSecret)

	// Stats & Health
	mux.Handle("GET /api/v1/admin/stats", auth(http.HandlerFunc(handler.GetStatsHandler)))
	mux.Handle("GET /admin/stats", auth(http.HandlerFunc(handler.GetStatsHandler)))
	mux.Handle("GET /api/v1/admin/health", auth(http.HandlerFunc(handler.GetStatsHandler)))
	mux.Handle("GET /admin/health", auth(http.HandlerFunc(handler.GetStatsHandler)))

	// Applications
	mux.Handle("GET /api/v1/admin/applications", auth(http.HandlerFunc(handler.GetAllApplicationsHandler)))
	mux.Handle("GET /admin/applications", auth(http.HandlerFunc(handler.GetAllApplicationsHandler)))
	mux.Handle("GET /api/v1/admin/applications/{id}/dashboard", auth(http.HandlerFunc(handler.GetApplicationDashboardHandler)))
	mux.Handle("GET /admin/applications/{id}/dashboard", auth(http.HandlerFunc(handler.GetApplicationDashboardHandler)))

	// Endpoints
	mux.Handle("GET /api/v1/admin/endpoints", auth(http.HandlerFunc(handler.GetAllEndpointsHandler)))
	mux.Handle("GET /admin/endpoints", auth(http.HandlerFunc(handler.GetAllEndpointsHandler)))

	// Events
	mux.Handle("GET /api/v1/admin/events", auth(http.HandlerFunc(handler.GetAllEventsHandler)))
	mux.Handle("GET /admin/events", auth(http.HandlerFunc(handler.GetAllEventsHandler)))
	mux.Handle("GET /api/v1/admin/events/{id}", auth(http.HandlerFunc(handler.GetEventHandler)))
	mux.Handle("GET /admin/events/{id}", auth(http.HandlerFunc(handler.GetEventHandler)))

	// Deliveries
	mux.Handle("GET /api/v1/admin/deliveries", auth(http.HandlerFunc(handler.GetAllDeliveriesHandler)))
	mux.Handle("GET /admin/deliveries", auth(http.HandlerFunc(handler.GetAllDeliveriesHandler)))
	mux.Handle("GET /api/v1/admin/deliveries/{id}", auth(http.HandlerFunc(handler.GetDeliveryHandler)))
	mux.Handle("GET /admin/deliveries/{id}", auth(http.HandlerFunc(handler.GetDeliveryHandler)))

	// Event Types
	mux.Handle("GET /api/v1/admin/event-types", auth(http.HandlerFunc(handler.GetAllEventTypesHandler)))
	mux.Handle("GET /admin/event-types", auth(http.HandlerFunc(handler.GetAllEventTypesHandler)))
}
