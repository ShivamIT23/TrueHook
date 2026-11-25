package outbox

import (
	"testing"
	"time"
)

func TestNewOutboxDefaults(t *testing.T) {
	w := New(Config{})
	if w.pollInterval != DefaultPollInterval {
		t.Errorf("expected default poll interval %v, got %v", DefaultPollInterval, w.pollInterval)
	}
	if w.batchSize != DefaultBatchSize {
		t.Errorf("expected default batch size %d, got %d", DefaultBatchSize, w.batchSize)
	}

	custom := New(Config{
		PollInterval: 500 * time.Millisecond,
		BatchSize:    100,
	})
	if custom.pollInterval != 500*time.Millisecond || custom.batchSize != 100 {
		t.Errorf("custom outbox config not applied properly: %+v", custom)
	}
}
