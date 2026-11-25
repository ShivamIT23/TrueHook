package circuitbreaker

import (
	"testing"
	"time"
)

func TestNewCircuitBreakerDefaults(t *testing.T) {
	w := New(Config{})
	if w.evaluationInterval != DefaultEvaluationInterval {
		t.Errorf("expected default evaluation interval %v, got %v", DefaultEvaluationInterval, w.evaluationInterval)
	}
	if w.failureThreshold != DefaultFailureThreshold {
		t.Errorf("expected default failure threshold %d, got %d", DefaultFailureThreshold, w.failureThreshold)
	}

	custom := New(Config{
		EvaluationInterval: 10 * time.Second,
		FailureWindow:      30 * time.Minute,
		FailureThreshold:   10,
	})
	if custom.evaluationInterval != 10*time.Second || custom.failureThreshold != 10 {
		t.Errorf("custom circuit breaker config not applied properly: %+v", custom)
	}
}
