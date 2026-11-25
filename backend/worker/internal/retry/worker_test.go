package retry

import (
	"testing"
	"time"
)

func TestNewRetryDefaults(t *testing.T) {
	w := New(Config{})
	if w.pollInterval != DefaultPollInterval {
		t.Errorf("expected default poll interval %v, got %v", DefaultPollInterval, w.pollInterval)
	}
	if w.batchSize != DefaultBatchSize {
		t.Errorf("expected default batch size %d, got %d", DefaultBatchSize, w.batchSize)
	}

	custom := New(Config{
		PollInterval: 5 * time.Second,
		BatchSize:    25,
	})
	if custom.pollInterval != 5*time.Second || custom.batchSize != 25 {
		t.Errorf("custom retry config not applied properly: %+v", custom)
	}
}
