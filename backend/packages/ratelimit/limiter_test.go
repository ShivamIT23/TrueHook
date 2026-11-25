package ratelimit

import (
	"testing"
	"time"
)

func TestLimiterBurstAndDepletion(t *testing.T) {
	// Rate: 1 token/sec, Burst: 3
	limiter := NewLimiter(1.0, 3, 1*time.Minute)
	defer limiter.Close()

	key := "client-1"

	// 1st request should be allowed (remaining 2)
	allowed, remaining, _ := limiter.Allow(key)
	if !allowed || remaining != 2 {
		t.Fatalf("expected allowed=true, remaining=2; got allowed=%v, remaining=%d", allowed, remaining)
	}

	// 2nd request allowed (remaining 1)
	allowed, remaining, _ = limiter.Allow(key)
	if !allowed || remaining != 1 {
		t.Fatalf("expected allowed=true, remaining=1; got allowed=%v, remaining=%d", allowed, remaining)
	}

	// 3rd request allowed (remaining 0)
	allowed, remaining, _ = limiter.Allow(key)
	if !allowed || remaining != 0 {
		t.Fatalf("expected allowed=true, remaining=0; got allowed=%v, remaining=%d", allowed, remaining)
	}

	// 4th request must be rejected (exhausted)
	allowed, remaining, retryAfter := limiter.Allow(key)
	if allowed || remaining != 0 || retryAfter <= 0 {
		t.Fatalf("expected allowed=false, remaining=0, retryAfter>0; got allowed=%v, remaining=%d, retryAfter=%d", allowed, remaining, retryAfter)
	}
}

func TestLimiterDifferentKeys(t *testing.T) {
	limiter := NewLimiter(10.0, 1, 1*time.Minute)
	defer limiter.Close()

	// Exhaust key A
	allowed, _, _ := limiter.Allow("key-A")
	if !allowed {
		t.Fatal("key-A first request should be allowed")
	}
	allowed, _, _ = limiter.Allow("key-A")
	if allowed {
		t.Fatal("key-A second request should be blocked")
	}

	// Key B should still be allowed
	allowed, _, _ = limiter.Allow("key-B")
	if !allowed {
		t.Fatal("key-B should be independent and allowed")
	}
}
