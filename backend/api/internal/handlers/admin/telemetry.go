package admin

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	adminTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/admin"
	"github.com/ShivamIT23/TrueHook/backend/packages/common/response"
)

// GetStatsHandler returns high-level system telemetry for operators.
// GET /api/v1/admin/stats
// GET /admin/stats
func (h *Handler) GetStatsHandler(w http.ResponseWriter, r *http.Request) {
	stats, err := h.service.GetStats(r.Context())
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "System stats retrieved successfully", stats)
}

// GetAllApplicationsHandler returns all applications across all tenants.
// GET /api/v1/admin/applications
// GET /admin/applications
func (h *Handler) GetAllApplicationsHandler(w http.ResponseWriter, r *http.Request) {
	apps, err := h.service.GetAllApplications(r.Context())
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Applications retrieved successfully", apps)
}

// GetApplicationDashboardHandler returns a full dashboard view for a single application.
// GET /api/v1/admin/applications/{id}/dashboard
// GET /admin/applications/{id}/dashboard
func (h *Handler) GetApplicationDashboardHandler(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if strings.TrimSpace(id) == "" {
		response.Fail(w, http.StatusBadRequest, "Application ID is required", nil, "INVALID_ID")
		return
	}

	dashboard, err := h.service.GetApplicationDashboard(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		case errors.Is(err, adminTypes.ErrNotFound):
			response.Fail(w, http.StatusNotFound, "Application not found", nil, "NOT_FOUND")
		case errors.Is(err, adminTypes.ErrInvalidID):
			response.Fail(w, http.StatusBadRequest, "Invalid application ID format", nil, "INVALID_ID")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Application dashboard retrieved successfully", dashboard)
}

// GetAllEndpointsHandler returns all endpoints across the platform.
// GET /api/v1/admin/endpoints
// GET /admin/endpoints
func (h *Handler) GetAllEndpointsHandler(w http.ResponseWriter, r *http.Request) {
	endpoints, err := h.service.GetAllEndpoints(r.Context())
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Endpoints retrieved successfully", endpoints)
}

// GetAllEventsHandler returns paginated events across all applications.
// GET /api/v1/admin/events
// GET /admin/events
func (h *Handler) GetAllEventsHandler(w http.ResponseWriter, r *http.Request) {
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit := 50
	offset := 0
	if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
		limit = l
	}
	if o, err := strconv.Atoi(offsetStr); err == nil && o >= 0 {
		offset = o
	}

	events, err := h.service.GetAllEvents(r.Context(), limit, offset)
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Events retrieved successfully", events)
}

// GetEventHandler returns full event details and all target fanout deliveries.
// GET /api/v1/admin/events/{id}
// GET /admin/events/{id}
func (h *Handler) GetEventHandler(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if strings.TrimSpace(id) == "" {
		response.Fail(w, http.StatusBadRequest, "Event ID is required", nil, "INVALID_ID")
		return
	}

	eventDetail, err := h.service.GetEvent(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		case errors.Is(err, adminTypes.ErrNotFound):
			response.Fail(w, http.StatusNotFound, "Event not found", nil, "NOT_FOUND")
		case errors.Is(err, adminTypes.ErrInvalidID):
			response.Fail(w, http.StatusBadRequest, "Invalid event ID format", nil, "INVALID_ID")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Event retrieved successfully", eventDetail)
}

// GetAllDeliveriesHandler returns deliveries across the platform with optional status filter.
// GET /api/v1/admin/deliveries
// GET /admin/deliveries
func (h *Handler) GetAllDeliveriesHandler(w http.ResponseWriter, r *http.Request) {
	status := r.URL.Query().Get("status")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit := 50
	offset := 0
	if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
		limit = l
	}
	if o, err := strconv.Atoi(offsetStr); err == nil && o >= 0 {
		offset = o
	}

	deliveries, err := h.service.GetAllDeliveries(r.Context(), status, limit, offset)
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Deliveries retrieved successfully", deliveries)
}

// GetDeliveryHandler returns full delivery attempt logs, status, and payload.
// GET /api/v1/admin/deliveries/{id}
// GET /admin/deliveries/{id}
func (h *Handler) GetDeliveryHandler(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if strings.TrimSpace(id) == "" {
		response.Fail(w, http.StatusBadRequest, "Delivery ID is required", nil, "INVALID_ID")
		return
	}

	deliveryDetail, err := h.service.GetDelivery(r.Context(), id)
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		case errors.Is(err, adminTypes.ErrNotFound):
			response.Fail(w, http.StatusNotFound, "Delivery not found", nil, "NOT_FOUND")
		case errors.Is(err, adminTypes.ErrInvalidID):
			response.Fail(w, http.StatusBadRequest, "Invalid delivery ID format", nil, "INVALID_ID")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Delivery details retrieved successfully", deliveryDetail)
}

// GetAllEventTypesHandler returns all event types registered across applications.
// GET /api/v1/admin/event-types
// GET /admin/event-types
func (h *Handler) GetAllEventTypesHandler(w http.ResponseWriter, r *http.Request) {
	eventTypes, err := h.service.GetAllEventTypes(r.Context())
	if err != nil {
		switch {
		case errors.Is(err, adminTypes.ErrNotAuthorized), errors.Is(err, adminTypes.ErrAdminOnly):
			response.Fail(w, http.StatusForbidden, "Admin privileges required", nil, "FORBIDDEN")
		default:
			response.Fail(w, http.StatusInternalServerError, err.Error(), nil, "INTERNAL_ERROR")
		}
		return
	}

	response.Success(w, http.StatusOK, "Event types retrieved successfully", eventTypes)
}
