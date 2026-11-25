package nats

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/nats-io/nats.go"
	"github.com/nats-io/nats.go/jetstream"
)

const (
	StreamWebhookDeliveries = "WEBHOOK_DELIVERIES"
	SubjectWebhookDeliver   = "webhooks.deliver"
	ConsumerDeliveryWorker  = "webhook-delivery-worker"
)

// DeliveryMessage defines the event delivery job payload published to NATS JetStream.
type DeliveryMessage struct {
	DeliveryID    string    `json:"delivery_id"`
	EventID       string    `json:"event_id"`
	EndpointID    string    `json:"endpoint_id"`
	AttemptNumber int32     `json:"attempt_number"`
	Timestamp     time.Time `json:"timestamp"`
}

// DeliveryPublisher provides an explicit interface for publishing webhook delivery jobs.
type DeliveryPublisher interface {
	PublishDelivery(ctx context.Context, msg DeliveryMessage) error
}

// Client wraps a NATS connection and JetStream context.
type Client struct {
	nc *nats.Conn
	js jetstream.JetStream
}

// ConnectNATS connects to the NATS server and returns the underlying connection.
func ConnectNATS(natsURL string) (*nats.Conn, error) {
	nc, err := nats.Connect(natsURL, nats.Timeout(5*time.Second))
	if err != nil {
		return nil, fmt.Errorf("failed to connect to NATS: %w", err)
	}
	return nc, nil
}

// NewClient initializes a NATS connection and creates the JetStream context.
func NewClient(natsURL string) (*Client, error) {
	nc, err := ConnectNATS(natsURL)
	if err != nil {
		return nil, err
	}

	js, err := jetstream.New(nc)
	if err != nil {
		nc.Close()
		return nil, fmt.Errorf("failed to initialize JetStream: %w", err)
	}

	return &Client{
		nc: nc,
		js: js,
	}, nil
}

// EnsureDeliveryStream creates or updates the WEBHOOK_DELIVERIES stream.
func (c *Client) EnsureDeliveryStream(ctx context.Context) (jetstream.Stream, error) {
	return c.js.CreateOrUpdateStream(ctx, jetstream.StreamConfig{
		Name:      StreamWebhookDeliveries,
		Subjects:  []string{SubjectWebhookDeliver},
		Storage:   jetstream.FileStorage,
		Retention: jetstream.WorkQueuePolicy,
		MaxAge:    7 * 24 * time.Hour,
	})
}

// PublishDelivery serializes and publishes a delivery message to the JetStream subject.
func (c *Client) PublishDelivery(ctx context.Context, msg DeliveryMessage) error {
	data, err := json.Marshal(msg)
	if err != nil {
		return fmt.Errorf("failed to marshal delivery message: %w", err)
	}

	_, err = c.js.Publish(ctx, SubjectWebhookDeliver, data)
	if err != nil {
		return fmt.Errorf("failed to publish delivery message to NATS: %w", err)
	}

	return nil
}

// Conn returns the underlying NATS connection.
func (c *Client) Conn() *nats.Conn {
	return c.nc
}

// JetStream returns the JetStream interface.
func (c *Client) JetStream() jetstream.JetStream {
	return c.js
}

// Close closes the underlying NATS connection.
func (c *Client) Close() {
	if c.nc != nil {
		c.nc.Close()
	}
}
