package delivery

import (
	"errors"
	"testing"
	"time"
)

func TestCalculateBackoff(t *testing.T) {
	for attempt := int32(1); attempt <= 6; attempt++ {
		backoff := CalculateBackoff(attempt)
		if backoff <= 0 {
			t.Errorf("expected positive backoff duration, got %v for attempt %d", backoff, attempt)
		}
	}

	// Verify attempt 1 is roughly ~10s (+/- 20%)
	b1 := CalculateBackoff(1)
	if b1 < 7*time.Second || b1 > 13*time.Second {
		t.Errorf("attempt 1 backoff expected between 7s and 13s, got %v", b1)
	}

	// Verify attempt 2 is roughly ~1m (+/- 20%)
	b2 := CalculateBackoff(2)
	if b2 < 45*time.Second || b2 > 75*time.Second {
		t.Errorf("attempt 2 backoff expected between 45s and 75s, got %v", b2)
	}
}

func TestIsRetryable(t *testing.T) {
	tests := []struct {
		name       string
		statusCode int
		err        error
		expected   bool
	}{
		{"200 OK", 200, nil, false},
		{"201 Created", 201, nil, false},
		{"204 No Content", 204, nil, false},
		{"400 Bad Request", 400, nil, false},
		{"401 Unauthorized", 401, nil, false},
		{"403 Forbidden", 403, nil, false},
		{"404 Not Found", 404, nil, false},
		{"410 Gone", 410, nil, false},
		{"422 Unprocessable", 422, nil, false},
		{"429 Too Many Requests", 429, nil, true},
		{"500 Internal Error", 500, nil, true},
		{"502 Bad Gateway", 502, nil, true},
		{"503 Service Unavailable", 503, nil, true},
		{"504 Gateway Timeout", 504, nil, true},
		{"Network Connection Timeout", 0, errors.New("i/o timeout"), true},
		{"DNS Resolution Error", 0, errors.New("no such host"), true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := IsRetryable(tt.statusCode, tt.err)
			if result != tt.expected {
				t.Errorf("for status=%d, err=%v expected retryable=%v, got=%v", tt.statusCode, tt.err, tt.expected, result)
			}
		})
	}
}

func TestNewDeliveryDefaults(t *testing.T) {
	w := New(Config{})
	if w.concurrency != DefaultConcurrency {
		t.Errorf("expected default concurrency %d, got %d", DefaultConcurrency, w.concurrency)
	}
	if w.maxAttempts != DefaultMaxAttempts {
		t.Errorf("expected default max attempts %d, got %d", DefaultMaxAttempts, w.maxAttempts)
	}
	if w.httpClient == nil {
		t.Fatal("expected default httpClient to be initialized")
	}
}
