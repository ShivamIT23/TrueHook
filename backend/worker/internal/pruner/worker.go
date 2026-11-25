package pruner

import (
	"context"
	"errors"
	"log"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	DefaultPruneInterval          = 1 * time.Hour
	DefaultAttemptRetentionDays   = 30 * 24 * time.Hour
	DefaultOutboxRetentionHours   = 24 * time.Hour
	DefaultDeduplicationRetention = 7 * 24 * time.Hour
)

// PruneResult records statistics of a pruning cycle.
type PruneResult struct {
	AttemptsPruned          int64
	OutboxPruned            int64
	ProcessedWebhooksPruned int64
	ProcessedMessagesPruned int64
}

// Config holds configuration for the data retention and pruning worker.
type Config struct {
	DBPool                 *pgxpool.Pool
	PruneInterval          time.Duration
	AttemptRetentionDays   time.Duration
	OutboxRetentionHours   time.Duration
	DeduplicationRetention time.Duration
}

// Worker periodically purges historical attempt logs, published outbox records,
// and deduplication records to prevent database bloat and disk exhaustion in production.
type Worker struct {
	pool                   *pgxpool.Pool
	repo                   *core.Queries
	pruneInterval          time.Duration
	attemptRetention       time.Duration
	outboxRetention        time.Duration
	deduplicationRetention time.Duration
}

// New constructs a pruner Worker with production default policies.
func New(cfg Config) *Worker {
	interval := cfg.PruneInterval
	if interval <= 0 {
		interval = DefaultPruneInterval
	}

	attemptRetention := cfg.AttemptRetentionDays
	if attemptRetention <= 0 {
		attemptRetention = DefaultAttemptRetentionDays
	}

	outboxRetention := cfg.OutboxRetentionHours
	if outboxRetention <= 0 {
		outboxRetention = DefaultOutboxRetentionHours
	}

	dedupRetention := cfg.DeduplicationRetention
	if dedupRetention <= 0 {
		dedupRetention = DefaultDeduplicationRetention
	}

	return &Worker{
		pool:                   cfg.DBPool,
		repo:                   core.New(cfg.DBPool),
		pruneInterval:          interval,
		attemptRetention:       attemptRetention,
		outboxRetention:        outboxRetention,
		deduplicationRetention: dedupRetention,
	}
}

// PruneOnce executes one cycle of data retention cleanup across all high-volume tables.
func (p *Worker) PruneOnce(ctx context.Context) (*PruneResult, error) {
	if p.pool == nil {
		return &PruneResult{}, nil
	}

	now := time.Now().UTC()
	result := &PruneResult{}

	// 1. Prune old delivery attempts
	attemptCutoff := core.TimeToTimestamp(now.Add(-p.attemptRetention))
	attemptsDeleted, err := p.repo.PruneOldDeliveryAttempts(ctx, attemptCutoff)
	if err != nil {
		log.Printf("[pruner] Failed to prune delivery attempts: %v", err)
	} else {
		result.AttemptsPruned = attemptsDeleted
	}

	// 2. Prune old published outbox entries
	outboxCutoff := core.TimeToTimestamp(now.Add(-p.outboxRetention))
	outboxDeleted, err := p.repo.PruneOldOutbox(ctx, outboxCutoff)
	if err != nil {
		log.Printf("[pruner] Failed to prune outbox entries: %v", err)
	} else {
		result.OutboxPruned = outboxDeleted
	}

	// 3. Prune old processed webhooks dedup entries
	dedupCutoff := core.TimeToTimestamp(now.Add(-p.deduplicationRetention))
	webhooksDeleted, err := p.repo.PruneOldProcessedWebhooks(ctx, dedupCutoff)
	if err != nil {
		log.Printf("[pruner] Failed to prune processed webhooks: %v", err)
	} else {
		result.ProcessedWebhooksPruned = webhooksDeleted
	}

	// 4. Prune old processed messages dedup entries
	messagesDeleted, err := p.repo.PruneOldProcessedMessages(ctx, dedupCutoff)
	if err != nil {
		log.Printf("[pruner] Failed to prune processed messages: %v", err)
	} else {
		result.ProcessedMessagesPruned = messagesDeleted
	}

	return result, nil
}

// Start launches the pruner ticker loop until context cancellation.
func (p *Worker) Start(ctx context.Context) error {
	log.Printf("[pruner] Data Retention & Pruning Worker started (interval: %v, attempts retention: %v)",
		p.pruneInterval, p.attemptRetention)
	ticker := time.NewTicker(p.pruneInterval)
	defer ticker.Stop()

	// Run initial sweep on boot
	if res, err := p.PruneOnce(ctx); err == nil && (res.AttemptsPruned > 0 || res.OutboxPruned > 0) {
		log.Printf("[pruner] Boot sweep complete: %d attempts, %d outbox, %d webhooks pruned",
			res.AttemptsPruned, res.OutboxPruned, res.ProcessedWebhooksPruned)
	}

	for {
		select {
		case <-ctx.Done():
			log.Println("[pruner] Pruner worker stopping...")
			return nil
		case <-ticker.C:
			res, err := p.PruneOnce(ctx)
			if err != nil && !errors.Is(err, context.Canceled) {
				log.Printf("[pruner] Error during prune cycle: %v", err)
			} else if res != nil && (res.AttemptsPruned > 0 || res.OutboxPruned > 0 || res.ProcessedWebhooksPruned > 0) {
				log.Printf("[pruner] Prune cycle complete: %d attempts, %d outbox, %d webhooks, %d messages pruned",
					res.AttemptsPruned, res.OutboxPruned, res.ProcessedWebhooksPruned, res.ProcessedMessagesPruned)
			}
		}
	}
}
