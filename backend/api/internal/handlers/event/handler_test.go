package event

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	eventTypes "github.com/ShivamIT23/TrueHook/backend/api/internal/types/event"
	"github.com/google/uuid"
)

type mockEventService struct {
	publishFunc func(ctx context.Context, req eventTypes.PublishEventRequest) (*eventTypes.EventDetailResponse, error)
	getFunc     func(ctx context.Context, applicationId, eventId string) (*eventTypes.EventDetailResponse, error)
	listFunc    func(ctx context.Context, applicationId string, limit, offset int32) (*eventTypes.EventsListResponse, error)
}

func (m *mockEventService) PublishEvent(ctx context.Context, req eventTypes.PublishEventRequest) (*eventTypes.EventDetailResponse, error) {
	if m.publishFunc != nil {
		return m.publishFunc(ctx, req)
	}
	return nil, nil
}

func (m *mockEventService) GetEvent(ctx context.Context, applicationId, eventId string) (*eventTypes.EventDetailResponse, error) {
	if m.getFunc != nil {
		return m.getFunc(ctx, applicationId, eventId)
	}
	return nil, nil
}

func (m *mockEventService) ListEvents(ctx context.Context, applicationId string, limit, offset int32) (*eventTypes.EventsListResponse, error) {
	if m.listFunc != nil {
		return m.listFunc(ctx, applicationId, limit, offset)
	}
	return nil, nil
}

func TestPublishEventHandler_IdempotencyKey(t *testing.T) {
	appID := uuid.New()
	eventID := uuid.New()
	eventTypeID := uuid.New()
	idempotencyKey := "req_key_9999"

	tests := []struct {
		name                 string
		headerIdempotencyKey string
		isReplay             bool
		expectedStatus       int
		expectedReplayHeader string
	}{
		{
			name:                 "First publish with Idempotency-Key returns 201 Created",
			headerIdempotencyKey: idempotencyKey,
			isReplay:             false,
			expectedStatus:       http.StatusCreated,
			expectedReplayHeader: "",
		},
		{
			name:                 "Replay publish with same Idempotency-Key returns 200 OK and Idempotent-Replay header",
			headerIdempotencyKey: idempotencyKey,
			isReplay:             true,
			expectedStatus:       http.StatusOK,
			expectedReplayHeader: "true",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			svc := &mockEventService{
				publishFunc: func(ctx context.Context, req eventTypes.PublishEventRequest) (*eventTypes.EventDetailResponse, error) {
					if req.IdempotencyKey != idempotencyKey {
						t.Errorf("expected IdempotencyKey %s, got %s", idempotencyKey, req.IdempotencyKey)
					}
					return &eventTypes.EventDetailResponse{
						EventResponse: eventTypes.EventResponse{
							ID:             eventID,
							ApplicationID:  appID,
							EventTypeID:    eventTypeID,
							EventTypeName:  "order.created",
							Payload:        req.Payload,
							IdempotencyKey: &idempotencyKey,
							IsReplay:       tt.isReplay,
							CreatedAt:      time.Now().UTC(),
						},
						Deliveries: []eventTypes.DeliverySummary{},
					}, nil
				},
			}

			handler := NewHandler(svc)

			body, _ := json.Marshal(map[string]interface{}{
				"event_type_id": eventTypeID.String(),
				"payload":       map[string]interface{}{"order_id": "123"},
			})

			req := httptest.NewRequest(http.MethodPost, "/api/v1/application/"+appID.String()+"/events", bytes.NewReader(body))
			req.SetPathValue("application_id", appID.String())
			if tt.headerIdempotencyKey != "" {
				req.Header.Set("Idempotency-Key", tt.headerIdempotencyKey)
			}

			rec := httptest.NewRecorder()
			handler.PublishEventHandler(rec, req)

			if rec.Code != tt.expectedStatus {
				t.Errorf("expected status %d, got %d", tt.expectedStatus, rec.Code)
			}

			replayHeader := rec.Header().Get("Idempotent-Replay")
			if replayHeader != tt.expectedReplayHeader {
				t.Errorf("expected Idempotent-Replay header %q, got %q", tt.expectedReplayHeader, replayHeader)
			}
		})
	}
}
