package retry

import (
	"context"
	"errors"
	"fmt"
	"log"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	DefaultPollInterval = 10 * time.Second
	DefaultBatchSize    = 50
)

// Config sets up options for the Retry Scheduler Worker.
type Config struct {
	DBPool       *pgxpool.Pool
	NatsClient   *customNats.Client
	PollInterval time.Duration
	BatchSize    int32
}

// Worker periodically claims pending retries with FOR UPDATE SKIP LOCKED
// and pushes them back onto the NATS JetStream delivery queue.
type Worker struct {
	pool         *pgxpool.Pool
	repo         *core.Queries
	natsClient   *customNats.Client
	pollInterval time.Duration
	batchSize    int32
}

// New constructs a retry scheduler Worker.
func New(cfg Config) *Worker {
	interval := cfg.PollInterval
	if interval <= 0 {
		interval = DefaultPollInterval
	}

	batchSize := cfg.BatchSize
	if batchSize <= 0 {
		batchSize = DefaultBatchSize
	}

	return &Worker{
		pool:         cfg.DBPool,
		repo:         core.New(cfg.DBPool),
		natsClient:   cfg.NatsClient,
		pollInterval: interval,
		batchSize:    batchSize,
	}
}

// ClaimAndEnqueue claims eligible retrying deliveries using FOR UPDATE SKIP LOCKED
// and publishes them to NATS JetStream with concurrency safety across worker replicas.
func (w *Worker) ClaimAndEnqueue(ctx context.Context) (int, error) {
	if w.pool == nil || w.natsClient == nil {
		return 0, nil
	}

	now := core.TimeToTimestamp(time.Now().UTC())
	claimed, err := w.repo.ClaimPendingDeliveriesForRetry(ctx, core.ClaimPendingDeliveriesForRetryParams{
		NextAttemptAt: now,
		Limit:         w.batchSize,
	})
	if err != nil {
		return 0, fmt.Errorf("failed to claim pending retries: %w", err)
	}

	enqueuedCount := 0
	for _, c := range claimed {
		delUUID := core.PgUUIDToUUID(c.ID).String()
		attemptNum := int32(1)
		if c.Attempts.Valid {
			attemptNum = c.Attempts.Int32 + 1
		}

		pubErr := w.natsClient.PublishDelivery(ctx, customNats.DeliveryMessage{
			DeliveryID:    delUUID,
			EventID:       core.PgUUIDToUUID(c.EventID).String(),
			EndpointID:    core.PgUUIDToUUID(c.EndpointID).String(),
			AttemptNumber: attemptNum,
			Timestamp:     time.Now().UTC(),
		})
		if pubErr != nil {
			log.Printf("[retry] Failed to re-enqueue claimed delivery %s: %v, reverting state", delUUID, pubErr)
			_ = w.repo.UpdateDeliveryStatus(ctx, core.UpdateDeliveryStatusParams{
				ID:            c.ID,
				Status:        "retrying",
				Attempts:      c.Attempts,
				NextAttemptAt: core.TimeToTimestamp(time.Now().UTC().Add(10 * time.Second)),
			})
			continue
		}
		enqueuedCount++
	}

	return enqueuedCount, nil
}

// Start launches the retry scheduler loop until context cancellation.
func (w *Worker) Start(ctx context.Context) error {
	log.Printf("[retry] Concurrency-Safe Retry Scheduler started (poll: %v, batch: %d)", w.pollInterval, w.batchSize)
	ticker := time.NewTicker(w.pollInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Println("[retry] Retry scheduler stopping...")
			return nil
		case <-ticker.C:
			count, err := w.ClaimAndEnqueue(ctx)
			if err != nil && !errors.Is(err, context.Canceled) {
				log.Printf("[retry] Error during retry claim cycle: %v", err)
			} else if count > 0 {
				log.Printf("[retry] Re-enqueued %d retrying deliveries to NATS", count)
			}
		}
	}
}
