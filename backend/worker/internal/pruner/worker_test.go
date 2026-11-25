package pruner

import (
	"testing"
	"time"
)

func TestNewPrunerDefaults(t *testing.T) {
	w := New(Config{})
	if w.pruneInterval != DefaultPruneInterval {
		t.Errorf("expected default prune interval %v, got %v", DefaultPruneInterval, w.pruneInterval)
	}
	if w.attemptRetention != DefaultAttemptRetentionDays {
		t.Errorf("expected default attempt retention %v, got %v", DefaultAttemptRetentionDays, w.attemptRetention)
	}

	custom := New(Config{
		PruneInterval:        10 * time.Minute,
		AttemptRetentionDays: 7 * 24 * time.Hour,
		OutboxRetentionHours: 12 * time.Hour,
	})
	if custom.pruneInterval != 10*time.Minute || custom.attemptRetention != 7*24*time.Hour {
		t.Errorf("custom pruner config not applied properly: %+v", custom)
	}
}
