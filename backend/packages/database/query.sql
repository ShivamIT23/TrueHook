-- name: GetAdminById :one
SELECT * FROM admins
WHERE id = $1 LIMIT 1;

-- name: GetAdminByEmail :one
SELECT * FROM admins
WHERE email = $1 LIMIT 1;

-- name: CreateAdmin :one
INSERT INTO admins (
  name, email, password_hash
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateAdmin :exec
UPDATE admins
  set name = $2,
  email = $3
WHERE id = $1;

-- name: UpdateAdminPassword :exec
UPDATE admins
  set password_hash = $2
WHERE id = $1;

-- name: GetUserById :one
SELECT * FROM users
WHERE id = $1 LIMIT 1;

-- name: GetUserByEmail :one
SELECT * FROM users
WHERE email = $1 LIMIT 1;

-- name: ListUsers :many
SELECT * FROM users
ORDER BY email;

-- name: CreateUser :one
INSERT INTO users (
  name, email, password_hash
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateUser :exec
UPDATE users
  set name = $2,
  email = $3,
  password_hash = $4,
  logo_url = $5
WHERE id = $1;

-- name: DeleteUser :exec
DELETE FROM users
WHERE id = $1;

-- name: GetApplicationById :one
SELECT * FROM applications
WHERE id = $1 AND user_id = $2 LIMIT 1;

-- name: GetApplicationByName :one
SELECT * FROM applications
WHERE name = $1 AND user_id = $2 LIMIT 1;

-- name: GetApplicationsByUserId :many
SELECT * FROM applications
WHERE user_id = $1;

-- name: ListApplications :many
SELECT * FROM applications
ORDER BY name;

-- name: CreateApplication :one
INSERT INTO applications (
  user_id, name, description, logo_url
) VALUES (
  $1, $2, $3, $4
)
RETURNING *;

-- name: UpdateApplication :exec
UPDATE applications
  set name = $3, description = $4, logo_url = $5
WHERE id = $1 AND user_id = $2;

-- name: DeleteApplication :exec
DELETE FROM applications
WHERE id = $1 AND user_id = $2;

-- name: CreateEventType :one
INSERT INTO event_types (
  application_id, name, description
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateEventType :exec
UPDATE event_types et
SET
    name = $3,
    description = $4
FROM applications a
WHERE et.id = $1
  AND et.application_id = a.id
  AND a.user_id = $2;

-- name: GetEventTypesByApplicationId :many
SELECT et.*
FROM event_types et
JOIN applications a
    ON et.application_id = a.id
WHERE et.application_id = $1
  AND a.user_id = $2;

-- name: GetEventTypeById :one
SELECT et.*
FROM event_types et
JOIN applications a
    ON et.application_id = a.id
WHERE et.id = $1
  AND a.user_id = $2;

  
-- name: ListEventTypes :many
SELECT * FROM event_types
ORDER BY name;

-- name: DeleteEventType :exec
DELETE FROM event_types et
USING applications a
WHERE et.id = $1
  AND et.application_id = a.id
  AND a.user_id = $2;

-- name: CreateEndpoints :one
INSERT INTO endpoints (
  application_id, url, secret_encrypted
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateEndpoints :exec
UPDATE endpoints et
SET
    url = $3,
    secret_encrypted = $4,
    enabled = $5
FROM applications a
WHERE et.id = $1
  AND et.application_id = a.id
  AND a.user_id = $2;

-- name: GetEndpointsByApplicationId :many
SELECT et.*
FROM endpoints et
JOIN applications a
    ON et.application_id = a.id
WHERE et.application_id = $1
  AND a.user_id = $2;

-- name: GetEndpointsById :one
SELECT et.*
FROM endpoints et
JOIN applications a
    ON et.application_id = a.id
WHERE et.id = $1
  AND a.user_id = $2;

  
-- name: ListEndpoints :many
SELECT * FROM endpoints
ORDER BY id;

-- name: DeleteEndpoints :exec
DELETE FROM endpoints et
USING applications a
WHERE et.id = $1
  AND et.application_id = a.id
  AND a.user_id = $2;

-- ============================================================================
-- Endpoint Event Types Queries
-- ============================================================================

-- name: AddEndpointEventType :exec
INSERT INTO endpoint_event_types (
  endpoint_id, event_type_id
) VALUES (
  $1, $2
)
ON CONFLICT DO NOTHING;

-- name: RemoveEndpointEventType :exec
DELETE FROM endpoint_event_types
WHERE endpoint_id = $1 AND event_type_id = $2;

-- name: DeleteEndpointEventTypesByEndpointId :exec
DELETE FROM endpoint_event_types
WHERE endpoint_id = $1;

-- name: GetEventTypesByEndpointId :many
SELECT et.*
FROM event_types et
JOIN endpoint_event_types eet ON et.id = eet.event_type_id
WHERE eet.endpoint_id = $1
ORDER BY et.name ASC;

-- name: GetSubscribedEventTypeIdsByEndpointId :many
SELECT event_type_id
FROM endpoint_event_types
WHERE endpoint_id = $1;

-- name: GetEndpointsByEventTypeId :many
SELECT ep.*
FROM endpoints ep
JOIN endpoint_event_types eet ON ep.id = eet.endpoint_id
WHERE eet.event_type_id = $1 AND ep.enabled = TRUE
ORDER BY ep.created_at ASC;

-- name: GetEndpointsForEventDelivery :many
SELECT ep.*
FROM endpoints ep
WHERE ep.application_id = $1
  AND ep.enabled = TRUE
  AND EXISTS (
    SELECT 1 FROM endpoint_event_types eet
    WHERE eet.endpoint_id = ep.id AND eet.event_type_id = $2
  )
ORDER BY ep.created_at ASC;

-- ============================================================================
-- Events Queries
-- ============================================================================

-- name: CreateEvent :one
INSERT INTO events (
  application_id, event_type_id, payload, idempotency_key
) VALUES (
  $1, $2, $3, $4
)
RETURNING *;

-- name: GetEventByIdempotencyKey :one
SELECT e.*, et.name AS event_type_name
FROM events e
JOIN applications a ON e.application_id = a.id
JOIN event_types et ON e.event_type_id = et.id
WHERE e.application_id = $1 AND e.idempotency_key = $2 AND a.user_id = $3
LIMIT 1;

-- name: GetEventById :one
SELECT e.*, et.name AS event_type_name
FROM events e
JOIN applications a ON e.application_id = a.id
JOIN event_types et ON e.event_type_id = et.id
WHERE e.id = $1 AND a.user_id = $2
LIMIT 1;

-- name: ListEventsByApplicationId :many
SELECT e.*, et.name AS event_type_name
FROM events e
JOIN applications a ON e.application_id = a.id
JOIN event_types et ON e.event_type_id = et.id
WHERE e.application_id = $1 AND a.user_id = $2
ORDER BY e.created_at DESC
LIMIT $3 OFFSET $4;

-- name: CountEventsByApplicationId :one
SELECT COUNT(*)
FROM events e
JOIN applications a ON e.application_id = a.id
WHERE e.application_id = $1 AND a.user_id = $2;

-- ============================================================================
-- Deliveries Queries
-- ============================================================================

-- name: CreateDelivery :one
INSERT INTO deliveries (
  event_id, endpoint_id, status, attempts, next_attempt_at
) VALUES (
  $1, $2, $3, $4, $5
)
RETURNING *;

-- name: GetDelivery :one
SELECT * FROM deliveries
WHERE id = $1 LIMIT 1;

-- name: GetDeliveryForExecution :one
SELECT 
    d.id AS delivery_id,
    d.status AS delivery_status,
    d.attempts AS delivery_attempts,
    e.id AS event_id,
    e.payload AS event_payload,
    et.name AS event_type_name,
    ep.id AS endpoint_id,
    ep.url AS endpoint_url,
    ep.secret_encrypted AS endpoint_secret,
    ep.enabled AS endpoint_enabled
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN events e ON d.event_id = e.id
JOIN event_types et ON e.event_type_id = et.id
WHERE d.id = $1 LIMIT 1;

-- name: ListPendingDeliveriesForRetry :many
SELECT id FROM deliveries
WHERE status = 'retrying' AND next_attempt_at <= NOW()
ORDER BY next_attempt_at ASC
LIMIT $1;

-- name: GetDeliveryById :one
SELECT d.*, ep.url AS endpoint_url, et.name AS event_type_name, e.payload AS event_payload
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN events e ON d.event_id = e.id
JOIN event_types et ON e.event_type_id = et.id
JOIN applications a ON ep.application_id = a.id
WHERE d.id = $1 AND a.user_id = $2
LIMIT 1;

-- name: ListDeliveriesByApplicationId :many
SELECT d.*, ep.url AS endpoint_url, et.name AS event_type_name
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN events e ON d.event_id = e.id
JOIN event_types et ON e.event_type_id = et.id
JOIN applications a ON ep.application_id = a.id
WHERE a.id = $1 AND a.user_id = $2
ORDER BY d.created_at DESC
LIMIT $3 OFFSET $4;

-- name: ListDeliveriesByEventId :many
SELECT d.*, ep.url AS endpoint_url, et.name AS event_type_name
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN events e ON d.event_id = e.id
JOIN event_types et ON e.event_type_id = et.id
JOIN applications a ON ep.application_id = a.id
WHERE d.event_id = $1 AND a.user_id = $2
ORDER BY d.created_at DESC;

-- name: ListDeliveriesByEndpointId :many
SELECT d.*, ep.url AS endpoint_url, et.name AS event_type_name
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN events e ON d.event_id = e.id
JOIN event_types et ON e.event_type_id = et.id
JOIN applications a ON ep.application_id = a.id
WHERE d.endpoint_id = $1 AND a.user_id = $2
ORDER BY d.created_at DESC
LIMIT $3 OFFSET $4;

-- name: UpdateDeliveryStatus :exec
UPDATE deliveries
SET status = $2, attempts = $3, next_attempt_at = $4
WHERE id = $1;

-- name: UpdateDelivery :one
UPDATE deliveries
SET status = $2,
    attempts = $3,
    next_attempt_at = $4
WHERE id = $1
RETURNING *;

-- name: DeleteDelivery :exec
DELETE FROM deliveries
WHERE id = $1;

-- name: DeleteDeliveryByIdAndUser :exec
DELETE FROM deliveries d
USING endpoints ep, applications a
WHERE d.id = $1
  AND d.endpoint_id = ep.id
  AND ep.application_id = a.id
  AND a.user_id = $2;

-- name: CountDeliveriesByApplicationId :one
SELECT COUNT(*)
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN applications a ON ep.application_id = a.id
WHERE a.id = $1 AND a.user_id = $2;

-- name: GetApplicationDeliveryStats :many
SELECT 
    d.status,
    COUNT(*)::bigint AS count
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN applications a ON ep.application_id = a.id
WHERE a.id = $1 AND a.user_id = $2
GROUP BY d.status;

-- name: GetEndpointDeliveryStats :many
SELECT 
    d.status,
    COUNT(*)::bigint AS count
FROM deliveries d
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN applications a ON ep.application_id = a.id
WHERE ep.id = $1 AND a.user_id = $2
GROUP BY d.status;

-- ============================================================================
-- Delivery Attempts Queries
-- ============================================================================

-- name: CreateDeliveryAttempt :one
INSERT INTO delivery_attempts (
  delivery_id, attempt_number, request_headers, response_status, response_body, error_message, duration_ms
) VALUES (
  $1, $2, $3, $4, $5, $6, $7
)
RETURNING *;

-- name: GetDeliveryAttempt :one
SELECT * FROM delivery_attempts
WHERE id = $1 LIMIT 1;

-- name: GetDeliveryAttemptById :one
SELECT da.*
FROM delivery_attempts da
JOIN deliveries d ON da.delivery_id = d.id
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN applications a ON ep.application_id = a.id
WHERE da.id = $1 AND a.user_id = $2
LIMIT 1;

-- name: ListDeliveryAttemptsByDeliveryId :many
SELECT da.*
FROM delivery_attempts da
JOIN deliveries d ON da.delivery_id = d.id
JOIN endpoints ep ON d.endpoint_id = ep.id
JOIN applications a ON ep.application_id = a.id
WHERE da.delivery_id = $1 AND a.user_id = $2
ORDER BY da.attempt_number ASC;

-- name: UpdateDeliveryAttempt :one
UPDATE delivery_attempts
SET attempt_number = $2,
    request_headers = $3,
    response_status = $4,
    response_body = $5,
    error_message = $6,
    duration_ms = $7
WHERE id = $1
RETURNING *;

-- name: DeleteDeliveryAttempt :exec
DELETE FROM delivery_attempts
WHERE id = $1;

-- name: DeleteDeliveryAttemptsByDeliveryId :exec
DELETE FROM delivery_attempts
WHERE delivery_id = $1;

-- name: GetAPIById :one
SELECT * FROM api
WHERE id = $1 AND user_id = $2 LIMIT 1;

-- name: GetAPIByKey :one
SELECT * FROM api
WHERE api_key = $1 LIMIT 1;

-- name: GetAPIsByUserId :many
SELECT * FROM api
WHERE user_id = $1
ORDER BY created_at DESC;

-- name: CreateAPI :one
INSERT INTO api (
  user_id, api_key, api_credits_used
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateAPICredits :one
UPDATE api
SET api_credits_used = api_credits_used + $3,
    updated_at = NOW()
WHERE id = $1 AND user_id = $2
RETURNING *;

-- name: SetAPICredits :one
UPDATE api
SET api_credits_used = $3,
    updated_at = NOW()
WHERE id = $1 AND user_id = $2
RETURNING *;

-- name: RegenerateAPIKey :one
UPDATE api
SET api_key = $3,
    updated_at = NOW()
WHERE id = $1 AND user_id = $2
RETURNING *;

-- name: DeleteAPI :exec
DELETE FROM api
WHERE id = $1 AND user_id = $2;

-- ============================================================================
-- Processed Messages Queries
-- ============================================================================

-- name: CreateProcessedMessage :one
INSERT INTO processed_messages (
  message_id, consumer_name
) VALUES (
  $1, $2
)
RETURNING *;

-- name: CreateProcessedMessageWithTime :one
INSERT INTO processed_messages (
  message_id, consumer_name, processed_at
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: GetProcessedMessage :one
SELECT * FROM processed_messages
WHERE message_id = $1 AND consumer_name = $2 LIMIT 1;

-- name: GetProcessedMessageById :one
SELECT * FROM processed_messages
WHERE message_id = $1 LIMIT 1;

-- name: ListProcessedMessagesByConsumer :many
SELECT * FROM processed_messages
WHERE consumer_name = $1
ORDER BY processed_at DESC
LIMIT $2 OFFSET $3;

-- name: UpdateProcessedMessage :one
UPDATE processed_messages
SET consumer_name = $2,
    processed_at = $3
WHERE message_id = $1
RETURNING *;

-- name: DeleteProcessedMessage :exec
DELETE FROM processed_messages
WHERE message_id = $1;

-- name: DeleteProcessedMessageByConsumer :exec
DELETE FROM processed_messages
WHERE message_id = $1 AND consumer_name = $2;

-- ============================================================================
-- Outbox Queries
-- ============================================================================

-- name: CreateOutbox :one
INSERT INTO outbox (
  aggregate_id, event_type, payload
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: CreateOutboxWithPublishedAt :one
INSERT INTO outbox (
  aggregate_id, event_type, payload, published_at
) VALUES (
  $1, $2, $3, $4
)
RETURNING *;

-- name: GetOutboxById :one
SELECT * FROM outbox
WHERE id = $1 LIMIT 1;

-- name: ListUnpublishedOutbox :many
SELECT * FROM outbox
WHERE published_at IS NULL
ORDER BY created_at ASC
LIMIT $1;

-- name: ListOutboxByAggregateId :many
SELECT * FROM outbox
WHERE aggregate_id = $1
ORDER BY created_at DESC;

-- name: UpdateOutbox :one
UPDATE outbox
SET aggregate_id = $2,
    event_type = $3,
    payload = $4,
    published_at = $5
WHERE id = $1
RETURNING *;

-- name: MarkOutboxAsPublished :one
UPDATE outbox
SET published_at = $2
WHERE id = $1
RETURNING *;

-- name: DeleteOutbox :exec
DELETE FROM outbox
WHERE id = $1;

-- name: DeletePublishedOutbox :exec
DELETE FROM outbox
WHERE published_at IS NOT NULL AND published_at < $1;

-- ============================================================================
-- Processed Webhooks Queries
-- ============================================================================

-- name: CreateProcessedWebhook :one
INSERT INTO processed_webhooks (
  event_id
) VALUES (
  $1
)
RETURNING *;

-- name: CreateProcessedWebhookWithTime :one
INSERT INTO processed_webhooks (
  event_id, processed_at
) VALUES (
  $1, $2
)
RETURNING *;

-- name: GetProcessedWebhook :one
SELECT * FROM processed_webhooks
WHERE event_id = $1 LIMIT 1;

-- name: ListProcessedWebhooks :many
SELECT * FROM processed_webhooks
ORDER BY processed_at DESC
LIMIT $1 OFFSET $2;

-- name: UpdateProcessedWebhook :one
UPDATE processed_webhooks
SET processed_at = $2
WHERE event_id = $1
RETURNING *;

-- name: DeleteProcessedWebhook :exec
DELETE FROM processed_webhooks
WHERE event_id = $1;

-- ============================================================================
-- Production Background Workers Queries
-- ============================================================================

-- name: ClaimPendingDeliveriesForRetry :many
WITH claimable AS (
  SELECT deliv.id
  FROM deliveries deliv
  WHERE deliv.status = 'retrying'
    AND deliv.next_attempt_at <= $1
  ORDER BY deliv.next_attempt_at ASC
  LIMIT $2
  FOR UPDATE SKIP LOCKED
)
UPDATE deliveries d
SET status = 'delivering'
FROM claimable c
WHERE d.id = c.id
RETURNING d.id, d.event_id, d.endpoint_id, d.status, d.attempts;

-- name: ClaimUnpublishedOutbox :many
SELECT * FROM outbox
WHERE published_at IS NULL
ORDER BY created_at ASC
LIMIT $1
FOR UPDATE SKIP LOCKED;

-- name: PruneOldDeliveryAttempts :execrows
DELETE FROM delivery_attempts
WHERE created_at < $1;

-- name: PruneOldOutbox :execrows
DELETE FROM outbox
WHERE published_at IS NOT NULL AND published_at < $1;

-- name: PruneOldProcessedWebhooks :execrows
DELETE FROM processed_webhooks
WHERE processed_at < $1;

-- name: PruneOldProcessedMessages :execrows
DELETE FROM processed_messages
WHERE processed_at < $1;

-- name: FindFailingEndpoints :many
SELECT ep.id, ep.application_id, ep.url, COUNT(d.id)::int AS consecutive_failures
FROM endpoints ep
JOIN deliveries d ON d.endpoint_id = ep.id
WHERE ep.enabled = TRUE
  AND d.status = 'failed'
  AND d.created_at >= $1
  AND NOT EXISTS (
    SELECT 1 FROM deliveries d2
    WHERE d2.endpoint_id = ep.id
      AND d2.status = 'success'
      AND d2.created_at >= $1
  )
GROUP BY ep.id, ep.application_id, ep.url
HAVING COUNT(d.id) >= sqlc.arg(min_failures)::int;

-- name: DisableEndpointByCircuitBreaker :exec
UPDATE endpoints
SET enabled = FALSE
WHERE id = $1;


