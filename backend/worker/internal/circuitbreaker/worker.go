package circuitbreaker

import (
	"context"
	"errors"
	"fmt"
	"log"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/database/core"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	DefaultEvaluationInterval = 30 * time.Second
	DefaultFailureWindow      = 1 * time.Hour
	DefaultFailureThreshold   = 20
)

// Config holds options for the endpoint health circuit breaker worker.
type Config struct {
	DBPool             *pgxpool.Pool
	EvaluationInterval time.Duration
	FailureWindow      time.Duration
	FailureThreshold   int32
}

// Worker detects failing endpoints with high consecutive delivery failures
// and trips them to disabled, protecting TrueHook worker pools and destination servers.
type Worker struct {
	pool               *pgxpool.Pool
	repo               *core.Queries
	evaluationInterval time.Duration
	failureWindow      time.Duration
	failureThreshold   int32
}

// New constructs a circuit breaker Worker.
func New(cfg Config) *Worker {
	interval := cfg.EvaluationInterval
	if interval <= 0 {
		interval = DefaultEvaluationInterval
	}

	window := cfg.FailureWindow
	if window <= 0 {
		window = DefaultFailureWindow
	}

	threshold := cfg.FailureThreshold
	if threshold <= 0 {
		threshold = DefaultFailureThreshold
	}

	return &Worker{
		pool:               cfg.DBPool,
		repo:               core.New(cfg.DBPool),
		evaluationInterval: interval,
		failureWindow:      window,
		failureThreshold:   threshold,
	}
}

// EvaluateEndpoints queries endpoints with consecutive delivery failures exceeding the threshold
// within the time window and trips their status to disabled.
func (cb *Worker) EvaluateEndpoints(ctx context.Context) (int, error) {
	if cb.pool == nil {
		return 0, nil
	}

	windowStart := time.Now().UTC().Add(-cb.failureWindow)
	failing, err := cb.repo.FindFailingEndpoints(ctx, core.FindFailingEndpointsParams{
		CreatedAt:   core.TimeToTimestamp(windowStart),
		MinFailures: cb.failureThreshold,
	})
	if err != nil {
		return 0, fmt.Errorf("failed to query failing endpoints: %w", err)
	}

	disabledCount := 0
	for _, ep := range failing {
		epUUID := core.PgUUIDToUUID(ep.ID).String()
		log.Printf("[circuit-breaker] Tripping endpoint %s (url: %s) to DISABLED after %d consecutive failures in window %v",
			epUUID, ep.Url, ep.ConsecutiveFailures, cb.failureWindow)

		if err := cb.repo.DisableEndpointByCircuitBreaker(ctx, ep.ID); err != nil {
			log.Printf("[circuit-breaker] Failed to disable endpoint %s: %v", epUUID, err)
			continue
		}
		disabledCount++
	}

	return disabledCount, nil
}

// Start launches the circuit breaker evaluation loop until context cancellation.
func (cb *Worker) Start(ctx context.Context) error {
	log.Printf("[circuit-breaker] Circuit Breaker Worker started (interval: %v, window: %v, threshold: %d failures)",
		cb.evaluationInterval, cb.failureWindow, cb.failureThreshold)
	ticker := time.NewTicker(cb.evaluationInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Println("[circuit-breaker] Circuit breaker worker stopping...")
			return nil
		case <-ticker.C:
			count, err := cb.EvaluateEndpoints(ctx)
			if err != nil && !errors.Is(err, context.Canceled) {
				log.Printf("[circuit-breaker] Error evaluating endpoints: %v", err)
			} else if count > 0 {
				log.Printf("[circuit-breaker] Tripped %d failing endpoints to disabled", count)
			}
		}
	}
}
