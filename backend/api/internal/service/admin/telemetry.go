package admin

import (
	"context"
	"encoding/json"
	"errors"
	"math"
	"strings"
	"time"

	adminTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/admin"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

// GetStats compiles system-wide telemetry counters across the platform.
func (s *service) GetStats(ctx context.Context) (*adminTypes.SystemStatsResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	stats := &adminTypes.SystemStatsResponse{
		SystemHealth: map[string]string{
			"database": "healthy",
			"nats":     "healthy",
			"workers":  "healthy",
		},
		GeneratedAt: time.Now().UTC(),
	}

	if s.pool == nil {
		return stats, nil
	}

	// 1. Users count
	_ = s.pool.QueryRow(ctx, "SELECT COUNT(*) FROM users;").Scan(&stats.TotalUsers)

	// 2. Applications count
	_ = s.pool.QueryRow(ctx, "SELECT COUNT(*) FROM applications;").Scan(&stats.TotalApplications)

	// 3. Endpoints breakdown
	_ = s.pool.QueryRow(ctx, `
		SELECT 
			COUNT(*), 
			COALESCE(COUNT(*) FILTER (WHERE enabled = true), 0), 
			COALESCE(COUNT(*) FILTER (WHERE enabled = false), 0) 
		FROM endpoints;
	`).Scan(&stats.TotalEndpoints, &stats.ActiveEndpoints, &stats.DisabledEndpoints)

	// 4. Events count
	_ = s.pool.QueryRow(ctx, "SELECT COUNT(*) FROM events;").Scan(&stats.TotalEvents)

	// 5. Deliveries status breakdown
	rows, err := s.pool.Query(ctx, "SELECT status, COUNT(*) FROM deliveries GROUP BY status;")
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var status string
			var count int64
			if err := rows.Scan(&status, &count); err == nil {
				stats.TotalDeliveries += count
				switch strings.ToLower(status) {
				case "success":
					stats.SuccessfulDeliveries += count
				case "failed":
					stats.FailedDeliveries += count
				case "retrying":
					stats.RetryingDeliveries += count
				case "pending":
					stats.PendingDeliveries += count
				}
			}
		}
	}

	if stats.TotalDeliveries > 0 {
		rate := (float64(stats.SuccessfulDeliveries) / float64(stats.TotalDeliveries)) * 100.0
		stats.DeliverySuccessRate = math.Round(rate*10) / 10
	} else {
		stats.DeliverySuccessRate = 100.0
	}

	// 6. Average latency across delivery attempts
	_ = s.pool.QueryRow(ctx, "SELECT COALESCE(AVG(duration_ms), 0) FROM delivery_attempts;").Scan(&stats.AvgLatencyMs)
	stats.AvgLatencyMs = math.Round(stats.AvgLatencyMs*10) / 10

	// 7. Verify live database connection
	if err := s.pool.Ping(ctx); err != nil {
		stats.SystemHealth["database"] = "degraded: " + err.Error()
	}

	return stats, nil
}

// GetAllApplications retrieves all customer applications across all tenants.
func (s *service) GetAllApplications(ctx context.Context) ([]adminTypes.AdminApplicationResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	if s.pool == nil {
		return []adminTypes.AdminApplicationResponse{}, nil
	}

	query := `
		SELECT 
			a.id, a.user_id, u.name, u.email, a.name, 
			COALESCE(a.description, ''), COALESCE(a.logo_url, ''), a.created_at,
			(SELECT COUNT(*) FROM endpoints ep WHERE ep.application_id = a.id) AS ep_count,
			(SELECT COUNT(*) FROM events ev WHERE ev.application_id = a.id) AS ev_count,
			(SELECT COUNT(*) FROM deliveries d JOIN endpoints ep2 ON d.endpoint_id = ep2.id WHERE ep2.application_id = a.id) AS deliv_count
		FROM applications a
		JOIN users u ON a.user_id = u.id
		ORDER BY a.created_at DESC;
	`

	rows, err := s.pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var apps []adminTypes.AdminApplicationResponse
	for rows.Next() {
		var app adminTypes.AdminApplicationResponse
		if err := rows.Scan(
			&app.ID, &app.UserID, &app.UserName, &app.UserEmail, &app.Name,
			&app.Description, &app.LogoUrl, &app.CreatedAt,
			&app.EndpointsCount, &app.EventsCount, &app.DeliveriesCount,
		); err != nil {
			return nil, err
		}
		apps = append(apps, app)
	}

	return apps, nil
}

// GetApplicationDashboard retrieves full telemetry, endpoints, and recent events/deliveries for a specific application.
func (s *service) GetApplicationDashboard(ctx context.Context, idStr string) (*adminTypes.AdminApplicationDashboardResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	appID, err := uuid.Parse(strings.TrimSpace(idStr))
	if err != nil {
		return nil, adminTypes.ErrInvalidID
	}

	if s.pool == nil {
		return nil, adminTypes.ErrNotFound
	}

	// 1. Fetch application with owner info
	appQuery := `
		SELECT 
			a.id, a.user_id, u.name, u.email, a.name, 
			COALESCE(a.description, ''), COALESCE(a.logo_url, ''), a.created_at,
			(SELECT COUNT(*) FROM endpoints ep WHERE ep.application_id = a.id) AS ep_count,
			(SELECT COUNT(*) FROM events ev WHERE ev.application_id = a.id) AS ev_count,
			(SELECT COUNT(*) FROM deliveries d JOIN endpoints ep2 ON d.endpoint_id = ep2.id WHERE ep2.application_id = a.id) AS deliv_count
		FROM applications a
		JOIN users u ON a.user_id = u.id
		WHERE a.id = $1;
	`
	var app adminTypes.AdminApplicationResponse
	err = s.pool.QueryRow(ctx, appQuery, appID).Scan(
		&app.ID, &app.UserID, &app.UserName, &app.UserEmail, &app.Name,
		&app.Description, &app.LogoUrl, &app.CreatedAt,
		&app.EndpointsCount, &app.EventsCount, &app.DeliveriesCount,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, adminTypes.ErrNotFound
		}
		return nil, err
	}

	// 2. Compute application-specific statistics
	stats := adminTypes.SystemStatsResponse{
		TotalApplications: 1,
		TotalEndpoints:    app.EndpointsCount,
		TotalEvents:       app.EventsCount,
		TotalDeliveries:   app.DeliveriesCount,
		SystemHealth: map[string]string{
			"database": "healthy",
			"nats":     "healthy",
		},
		GeneratedAt: time.Now().UTC(),
	}

	_ = s.pool.QueryRow(ctx, `
		SELECT 
			COALESCE(COUNT(*) FILTER (WHERE ep.enabled = true), 0), 
			COALESCE(COUNT(*) FILTER (WHERE ep.enabled = false), 0) 
		FROM endpoints ep WHERE ep.application_id = $1;
	`, appID).Scan(&stats.ActiveEndpoints, &stats.DisabledEndpoints)

	delivRows, err := s.pool.Query(ctx, `
		SELECT d.status, COUNT(*) 
		FROM deliveries d 
		JOIN endpoints ep ON d.endpoint_id = ep.id 
		WHERE ep.application_id = $1 
		GROUP BY d.status;
	`, appID)
	if err == nil {
		defer delivRows.Close()
		for delivRows.Next() {
			var status string
			var count int64
			if err := delivRows.Scan(&status, &count); err == nil {
				switch strings.ToLower(status) {
				case "success":
					stats.SuccessfulDeliveries += count
				case "failed":
					stats.FailedDeliveries += count
				case "retrying":
					stats.RetryingDeliveries += count
				case "pending":
					stats.PendingDeliveries += count
				}
			}
		}
	}

	if stats.TotalDeliveries > 0 {
		rate := (float64(stats.SuccessfulDeliveries) / float64(stats.TotalDeliveries)) * 100.0
		stats.DeliverySuccessRate = math.Round(rate*10) / 10
	} else {
		stats.DeliverySuccessRate = 100.0
	}

	// 3. Fetch application endpoints
	endpointsQuery := `
		SELECT ep.id, ep.application_id, a.name, u.email, ep.url, ep.enabled, ep.created_at,
		       COALESCE(array_agg(et.name) FILTER (WHERE et.name IS NOT NULL), '{}') AS subscribed_types
		FROM endpoints ep
		JOIN applications a ON ep.application_id = a.id
		JOIN users u ON a.user_id = u.id
		LEFT JOIN endpoint_event_types eet ON ep.id = eet.endpoint_id
		LEFT JOIN event_types et ON eet.event_type_id = et.id
		WHERE ep.application_id = $1
		GROUP BY ep.id, ep.application_id, a.name, u.email, ep.url, ep.enabled, ep.created_at
		ORDER BY ep.created_at DESC;
	`
	epRows, err := s.pool.Query(ctx, endpointsQuery, appID)
	var endpoints []adminTypes.AdminEndpointResponse
	if err == nil {
		defer epRows.Close()
		for epRows.Next() {
			var ep adminTypes.AdminEndpointResponse
			if err := epRows.Scan(
				&ep.ID, &ep.ApplicationID, &ep.ApplicationName, &ep.UserEmail,
				&ep.Url, &ep.Enabled, &ep.CreatedAt, &ep.SubscribedEventTypes,
			); err == nil {
				endpoints = append(endpoints, ep)
			}
		}
	}

	// 4. Fetch recent events (up to 20)
	eventsQuery := `
		SELECT e.id, e.application_id, a.name, u.email, e.event_type_id, et.name, e.payload, e.created_at,
		       (SELECT COUNT(*) FROM deliveries d WHERE d.event_id = e.id) AS deliv_count
		FROM events e
		JOIN applications a ON e.application_id = a.id
		JOIN users u ON a.user_id = u.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE e.application_id = $1
		ORDER BY e.created_at DESC
		LIMIT 20;
	`
	evRows, err := s.pool.Query(ctx, eventsQuery, appID)
	var events []adminTypes.AdminEventResponse
	if err == nil {
		defer evRows.Close()
		for evRows.Next() {
			var ev adminTypes.AdminEventResponse
			if err := evRows.Scan(
				&ev.ID, &ev.ApplicationID, &ev.ApplicationName, &ev.UserEmail,
				&ev.EventTypeID, &ev.EventTypeName, &ev.Payload, &ev.CreatedAt,
				&ev.DeliveriesCount,
			); err == nil {
				events = append(events, ev)
			}
		}
	}

	// 5. Fetch recent deliveries (up to 20)
	deliveriesQuery := `
		SELECT d.id, d.event_id, d.endpoint_id, ep.application_id, a.name, ep.url, et.name, d.status, d.attempts, d.next_attempt_at, d.created_at
		FROM deliveries d
		JOIN endpoints ep ON d.endpoint_id = ep.id
		JOIN applications a ON ep.application_id = a.id
		JOIN events e ON d.event_id = e.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE ep.application_id = $1
		ORDER BY d.created_at DESC
		LIMIT 20;
	`
	delivsRows, err := s.pool.Query(ctx, deliveriesQuery, appID)
	var deliveries []adminTypes.AdminDeliveryResponse
	if err == nil {
		defer delivsRows.Close()
		for delivsRows.Next() {
			var d adminTypes.AdminDeliveryResponse
			if err := delivsRows.Scan(
				&d.ID, &d.EventID, &d.EndpointID, &d.ApplicationID, &d.ApplicationName,
				&d.EndpointUrl, &d.EventTypeName, &d.Status, &d.Attempts,
				&d.NextAttemptAt, &d.CreatedAt,
			); err == nil {
				deliveries = append(deliveries, d)
			}
		}
	}

	return &adminTypes.AdminApplicationDashboardResponse{
		Application:      app,
		Stats:            stats,
		Endpoints:        endpoints,
		RecentEvents:     events,
		RecentDeliveries: deliveries,
	}, nil
}

// GetAllEndpoints retrieves all endpoints across all customer applications.
func (s *service) GetAllEndpoints(ctx context.Context) ([]adminTypes.AdminEndpointResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	if s.pool == nil {
		return []adminTypes.AdminEndpointResponse{}, nil
	}

	query := `
		SELECT ep.id, ep.application_id, a.name, u.email, ep.url, ep.enabled, ep.created_at,
		       COALESCE(array_agg(et.name) FILTER (WHERE et.name IS NOT NULL), '{}') AS subscribed_types
		FROM endpoints ep
		JOIN applications a ON ep.application_id = a.id
		JOIN users u ON a.user_id = u.id
		LEFT JOIN endpoint_event_types eet ON ep.id = eet.endpoint_id
		LEFT JOIN event_types et ON eet.event_type_id = et.id
		GROUP BY ep.id, ep.application_id, a.name, u.email, ep.url, ep.enabled, ep.created_at
		ORDER BY ep.created_at DESC;
	`

	rows, err := s.pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var endpoints []adminTypes.AdminEndpointResponse
	for rows.Next() {
		var ep adminTypes.AdminEndpointResponse
		if err := rows.Scan(
			&ep.ID, &ep.ApplicationID, &ep.ApplicationName, &ep.UserEmail,
			&ep.Url, &ep.Enabled, &ep.CreatedAt, &ep.SubscribedEventTypes,
		); err != nil {
			return nil, err
		}
		endpoints = append(endpoints, ep)
	}

	return endpoints, nil
}

// GetAllEvents retrieves events across the platform with pagination.
func (s *service) GetAllEvents(ctx context.Context, limit int, offset int) ([]adminTypes.AdminEventResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	if limit <= 0 || limit > 100 {
		limit = 50
	}
	if offset < 0 {
		offset = 0
	}

	if s.pool == nil {
		return []adminTypes.AdminEventResponse{}, nil
	}

	query := `
		SELECT e.id, e.application_id, a.name, u.email, e.event_type_id, et.name, e.payload, e.created_at,
		       (SELECT COUNT(*) FROM deliveries d WHERE d.event_id = e.id) AS deliv_count
		FROM events e
		JOIN applications a ON e.application_id = a.id
		JOIN users u ON a.user_id = u.id
		JOIN event_types et ON e.event_type_id = et.id
		ORDER BY e.created_at DESC
		LIMIT $1 OFFSET $2;
	`

	rows, err := s.pool.Query(ctx, query, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var events []adminTypes.AdminEventResponse
	for rows.Next() {
		var ev adminTypes.AdminEventResponse
		if err := rows.Scan(
			&ev.ID, &ev.ApplicationID, &ev.ApplicationName, &ev.UserEmail,
			&ev.EventTypeID, &ev.EventTypeName, &ev.Payload, &ev.CreatedAt,
			&ev.DeliveriesCount,
		); err != nil {
			return nil, err
		}
		events = append(events, ev)
	}

	return events, nil
}

// GetEvent retrieves a specific event and all its fanout deliveries.
func (s *service) GetEvent(ctx context.Context, idStr string) (*adminTypes.AdminEventDetailResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	eventID, err := uuid.Parse(strings.TrimSpace(idStr))
	if err != nil {
		return nil, adminTypes.ErrInvalidID
	}

	if s.pool == nil {
		return nil, adminTypes.ErrNotFound
	}

	eventQuery := `
		SELECT e.id, e.application_id, a.name, u.email, e.event_type_id, et.name, e.payload, e.created_at,
		       (SELECT COUNT(*) FROM deliveries d WHERE d.event_id = e.id) AS deliv_count
		FROM events e
		JOIN applications a ON e.application_id = a.id
		JOIN users u ON a.user_id = u.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE e.id = $1;
	`
	var ev adminTypes.AdminEventResponse
	err = s.pool.QueryRow(ctx, eventQuery, eventID).Scan(
		&ev.ID, &ev.ApplicationID, &ev.ApplicationName, &ev.UserEmail,
		&ev.EventTypeID, &ev.EventTypeName, &ev.Payload, &ev.CreatedAt,
		&ev.DeliveriesCount,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, adminTypes.ErrNotFound
		}
		return nil, err
	}

	delivQuery := `
		SELECT d.id, d.event_id, d.endpoint_id, ep.application_id, a.name, ep.url, et.name, d.status, d.attempts, d.next_attempt_at, d.created_at
		FROM deliveries d
		JOIN endpoints ep ON d.endpoint_id = ep.id
		JOIN applications a ON ep.application_id = a.id
		JOIN events e ON d.event_id = e.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE d.event_id = $1
		ORDER BY d.created_at DESC;
	`
	delivRows, err := s.pool.Query(ctx, delivQuery, eventID)
	var deliveries []adminTypes.AdminDeliveryResponse
	if err == nil {
		defer delivRows.Close()
		for delivRows.Next() {
			var d adminTypes.AdminDeliveryResponse
			if err := delivRows.Scan(
				&d.ID, &d.EventID, &d.EndpointID, &d.ApplicationID, &d.ApplicationName,
				&d.EndpointUrl, &d.EventTypeName, &d.Status, &d.Attempts,
				&d.NextAttemptAt, &d.CreatedAt,
			); err == nil {
				deliveries = append(deliveries, d)
			}
		}
	}

	return &adminTypes.AdminEventDetailResponse{
		Event:      ev,
		Deliveries: deliveries,
	}, nil
}

// GetAllDeliveries retrieves deliveries across the platform with status filtering and pagination.
func (s *service) GetAllDeliveries(ctx context.Context, status string, limit int, offset int) ([]adminTypes.AdminDeliveryResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	if limit <= 0 || limit > 100 {
		limit = 50
	}
	if offset < 0 {
		offset = 0
	}

	if s.pool == nil {
		return []adminTypes.AdminDeliveryResponse{}, nil
	}

	status = strings.TrimSpace(strings.ToLower(status))

	query := `
		SELECT d.id, d.event_id, d.endpoint_id, ep.application_id, a.name, ep.url, et.name, d.status, d.attempts, d.next_attempt_at, d.created_at
		FROM deliveries d
		JOIN endpoints ep ON d.endpoint_id = ep.id
		JOIN applications a ON ep.application_id = a.id
		JOIN events e ON d.event_id = e.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE ($1 = '' OR d.status = $1)
		ORDER BY d.created_at DESC
		LIMIT $2 OFFSET $3;
	`

	rows, err := s.pool.Query(ctx, query, status, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var deliveries []adminTypes.AdminDeliveryResponse
	for rows.Next() {
		var d adminTypes.AdminDeliveryResponse
		if err := rows.Scan(
			&d.ID, &d.EventID, &d.EndpointID, &d.ApplicationID, &d.ApplicationName,
			&d.EndpointUrl, &d.EventTypeName, &d.Status, &d.Attempts,
			&d.NextAttemptAt, &d.CreatedAt,
		); err != nil {
			return nil, err
		}
		deliveries = append(deliveries, d)
	}

	return deliveries, nil
}

// GetDelivery retrieves a delivery, original payload, and all concrete attempt logs.
func (s *service) GetDelivery(ctx context.Context, idStr string) (*adminTypes.AdminDeliveryDetailResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	deliveryID, err := uuid.Parse(strings.TrimSpace(idStr))
	if err != nil {
		return nil, adminTypes.ErrInvalidID
	}

	if s.pool == nil {
		return nil, adminTypes.ErrNotFound
	}

	query := `
		SELECT d.id, d.event_id, d.endpoint_id, ep.application_id, a.name, ep.url, et.name, d.status, d.attempts, d.next_attempt_at, d.created_at, e.payload
		FROM deliveries d
		JOIN endpoints ep ON d.endpoint_id = ep.id
		JOIN applications a ON ep.application_id = a.id
		JOIN events e ON d.event_id = e.id
		JOIN event_types et ON e.event_type_id = et.id
		WHERE d.id = $1;
	`

	var d adminTypes.AdminDeliveryResponse
	var payload json.RawMessage
	err = s.pool.QueryRow(ctx, query, deliveryID).Scan(
		&d.ID, &d.EventID, &d.EndpointID, &d.ApplicationID, &d.ApplicationName,
		&d.EndpointUrl, &d.EventTypeName, &d.Status, &d.Attempts,
		&d.NextAttemptAt, &d.CreatedAt, &payload,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, adminTypes.ErrNotFound
		}
		return nil, err
	}

	attemptsQuery := `
		SELECT id, attempt_number, COALESCE(request_headers, '{}'::jsonb), COALESCE(response_status, 0), 
		       COALESCE(response_body, ''), COALESCE(error_message, ''), COALESCE(duration_ms, 0), created_at
		FROM delivery_attempts
		WHERE delivery_id = $1
		ORDER BY attempt_number ASC;
	`
	rows, err := s.pool.Query(ctx, attemptsQuery, deliveryID)
	var attempts []adminTypes.AdminDeliveryAttemptResponse
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var att adminTypes.AdminDeliveryAttemptResponse
			if err := rows.Scan(
				&att.ID, &att.AttemptNumber, &att.RequestHeaders, &att.ResponseStatus,
				&att.ResponseBody, &att.ErrorMessage, &att.DurationMs, &att.CreatedAt,
			); err == nil {
				attempts = append(attempts, att)
			}
		}
	}

	return &adminTypes.AdminDeliveryDetailResponse{
		Delivery:     d,
		EventPayload: payload,
		Attempts:     attempts,
	}, nil
}

// GetAllEventTypes retrieves all registered event types across applications.
func (s *service) GetAllEventTypes(ctx context.Context) ([]adminTypes.AdminEventTypeResponse, error) {
	if _, err := s.verifyAdmin(ctx); err != nil {
		return nil, err
	}

	if s.pool == nil {
		return []adminTypes.AdminEventTypeResponse{}, nil
	}

	query := `
		SELECT et.id, et.application_id, a.name, et.name, COALESCE(et.description, ''), et.created_at
		FROM event_types et
		JOIN applications a ON et.application_id = a.id
		ORDER BY et.created_at DESC;
	`

	rows, err := s.pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var eventTypes []adminTypes.AdminEventTypeResponse
	for rows.Next() {
		var et adminTypes.AdminEventTypeResponse
		if err := rows.Scan(
			&et.ID, &et.ApplicationID, &et.ApplicationName, &et.Name,
			&et.Description, &et.CreatedAt,
		); err != nil {
			return nil, err
		}
		eventTypes = append(eventTypes, et)
	}

	return eventTypes, nil
}
