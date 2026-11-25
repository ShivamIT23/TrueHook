package outbox

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	customNats "github.com/ShivamIT23/TrueHook/backend/packages/nats"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	DefaultPollInterval = 1 * time.Second
	DefaultBatchSize    = 50
)

// Config sets up options for the Transactional Outbox Worker.
type Config struct {
	DBPool       *pgxpool.Pool
	NatsClient   *customNats.Client
	PollInterval time.Duration
	BatchSize    int32
}

// Worker guarantees reliable publication from PostgreSQL outbox table to NATS JetStream.
type Worker struct {
	pool         *pgxpool.Pool
	repo         *core.Queries
	natsClient   *customNats.Client
	pollInterval time.Duration
	batchSize    int32
}

// New constructs an outbox Worker.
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

// ProcessBatch claims unpublished outbox rows using FOR UPDATE SKIP LOCKED,
// publishes them to NATS JetStream, and marks them published in a single atomic transaction.
func (w *Worker) ProcessBatch(ctx context.Context) (int, error) {
	if w.pool == nil || w.natsClient == nil {
		return 0, nil
	}

	tx, err := w.pool.Begin(ctx)
	if err != nil {
		return 0, fmt.Errorf("failed to begin outbox tx: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	qtx := w.repo.WithTx(tx)
	entries, err := qtx.ClaimUnpublishedOutbox(ctx, w.batchSize)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return 0, nil
		}
		return 0, fmt.Errorf("failed to claim outbox entries: %w", err)
	}

	if len(entries) == 0 {
		return 0, nil
	}

	publishedCount := 0
	for _, entry := range entries {
		var pubErr error
		if entry.EventType == "webhook.delivery" {
			var delMsg customNats.DeliveryMessage
			if err := json.Unmarshal(entry.Payload, &delMsg); err != nil {
				log.Printf("[outbox] Corrupt payload in outbox %s: %v", core.PgUUIDToUUID(entry.ID), err)
				continue
			}
			pubErr = w.natsClient.PublishDelivery(ctx, delMsg)
		} else {
			pubErr = w.natsClient.PublishDelivery(ctx, customNats.DeliveryMessage{
				DeliveryID: core.PgUUIDToUUID(entry.AggregateID).String(),
				Timestamp:  time.Now().UTC(),
			})
		}

		if pubErr != nil {
			log.Printf("[outbox] Failed to publish entry %s to NATS: %v", core.PgUUIDToUUID(entry.ID), pubErr)
			break
		}

		now := core.TimeToTimestamp(time.Now().UTC())
		_, markErr := qtx.MarkOutboxAsPublished(ctx, core.MarkOutboxAsPublishedParams{
			ID:          entry.ID,
			PublishedAt: now,
		})
		if markErr != nil {
			log.Printf("[outbox] Failed to mark entry %s as published: %v", core.PgUUIDToUUID(entry.ID), markErr)
			break
		}
		publishedCount++
	}

	if err := tx.Commit(ctx); err != nil {
		return 0, fmt.Errorf("failed to commit outbox transaction: %w", err)
	}

	return publishedCount, nil
}

// Start launches the outbox polling loop until context cancellation.
func (w *Worker) Start(ctx context.Context) error {
	log.Printf("[outbox] Transactional Outbox Worker started (poll: %v, batch: %d)", w.pollInterval, w.batchSize)
	ticker := time.NewTicker(w.pollInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Println("[outbox] Outbox worker stopping...")
			return nil
		case <-ticker.C:
			count, err := w.ProcessBatch(ctx)
			if err != nil && !errors.Is(err, context.Canceled) {
				log.Printf("[outbox] Error processing outbox batch: %v", err)
			} else if count > 0 {
				log.Printf("[outbox] Published %d outbox messages to NATS", count)
			}
		}
	}
}
