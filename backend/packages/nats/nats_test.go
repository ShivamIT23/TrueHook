package nats

import (
	"context"
	"encoding/json"
	"testing"
	"time"
)

type mockPublisher struct {
	published []DeliveryMessage
}

func (m *mockPublisher) PublishDelivery(ctx context.Context, msg DeliveryMessage) error {
	m.published = append(m.published, msg)
	return nil
}

func TestDeliveryMessageSerialization(t *testing.T) {
	msg := DeliveryMessage{
		DeliveryID:    "del-123",
		EventID:       "evt-456",
		EndpointID:    "ep-789",
		AttemptNumber: 1,
		Timestamp:     time.Now().UTC(),
	}

	data, err := json.Marshal(msg)
	if err != nil {
		t.Fatalf("failed to marshal: %v", err)
	}

	var parsed DeliveryMessage
	if err := json.Unmarshal(data, &parsed); err != nil {
		t.Fatalf("failed to unmarshal: %v", err)
	}

	if parsed.DeliveryID != msg.DeliveryID {
		t.Errorf("expected delivery ID %s, got %s", msg.DeliveryID, parsed.DeliveryID)
	}
	if parsed.EventID != msg.EventID {
		t.Errorf("expected event ID %s, got %s", msg.EventID, parsed.EventID)
	}
	if parsed.EndpointID != msg.EndpointID {
		t.Errorf("expected endpoint ID %s, got %s", msg.EndpointID, parsed.EndpointID)
	}
	if parsed.AttemptNumber != msg.AttemptNumber {
		t.Errorf("expected attempt number %d, got %d", msg.AttemptNumber, parsed.AttemptNumber)
	}
}

func TestMockPublisher(t *testing.T) {
	mock := &mockPublisher{}
	var pub DeliveryPublisher = mock

	msg := DeliveryMessage{
		DeliveryID:    "del-123",
		EventID:       "evt-456",
		EndpointID:    "ep-789",
		AttemptNumber: 1,
		Timestamp:     time.Now().UTC(),
	}

	err := pub.PublishDelivery(context.Background(), msg)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if len(mock.published) != 1 {
		t.Fatalf("expected 1 published message, got %d", len(mock.published))
	}
	if mock.published[0].DeliveryID != "del-123" {
		t.Errorf("expected delivery ID del-123, got %s", mock.published[0].DeliveryID)
	}
}
