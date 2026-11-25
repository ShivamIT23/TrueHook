package ratelimit

import (
	"sync"
	"time"
)

// bucket tracks token consumption for a single key.
type bucket struct {
	tokens     float64
	lastRefill time.Time
}

// Limiter provides a thread-safe token-bucket rate limiter with automatic stale key eviction.
type Limiter struct {
	mu              sync.RWMutex
	rate            float64       // Tokens replenished per second
	burst           float64       // Maximum bucket capacity
	buckets         map[string]*bucket
	cleanupInterval time.Duration
	stopCleanup     chan struct{}
}

// NewLimiter creates a token bucket limiter.
// rate: number of tokens refilled per second.
// burst: maximum burst capacity.
// cleanupInterval: frequency of stale key eviction (pass 0 for default 5 minutes).
func NewLimiter(rate float64, burst int, cleanupInterval time.Duration) *Limiter {
	if rate <= 0 {
		rate = 10
	}
	if burst <= 0 {
		burst = 30
	}
	if cleanupInterval <= 0 {
		cleanupInterval = 5 * time.Minute
	}

	limiter := &Limiter{
		rate:            rate,
		burst:           float64(burst),
		buckets:         make(map[string]*bucket),
		cleanupInterval: cleanupInterval,
		stopCleanup:     make(chan struct{}),
	}

	go limiter.cleanupLoop()

	return limiter
}

// Allow checks if 1 token can be consumed for the given key.
// Returns whether the request is allowed, remaining tokens, and estimated seconds until refill.
func (l *Limiter) Allow(key string) (bool, int, int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := time.Now()
	b, exists := l.buckets[key]
	if !exists {
		b = &bucket{
			tokens:     l.burst,
			lastRefill: now,
		}
		l.buckets[key] = b
	} else {
		// Refill tokens based on elapsed time
		elapsed := now.Sub(b.lastRefill).Seconds()
		b.tokens += elapsed * l.rate
		if b.tokens > l.burst {
			b.tokens = l.burst
		}
		b.lastRefill = now
	}

	if b.tokens >= 1.0 {
		b.tokens -= 1.0
		remaining := int(b.tokens)
		return true, remaining, 0
	}

	// Calculate seconds needed to acquire 1 token
	missing := 1.0 - b.tokens
	secondsToRefill := int(missing / l.rate)
	if secondsToRefill < 1 {
		secondsToRefill = 1
	}

	return false, 0, secondsToRefill
}

// Close stops the background eviction goroutine.
func (l *Limiter) Close() {
	close(l.stopCleanup)
}

// cleanupLoop periodically evicts buckets that haven't been active for over 10 minutes.
func (l *Limiter) cleanupLoop() {
	ticker := time.NewTicker(l.cleanupInterval)
	defer ticker.Stop()

	for {
		select {
		case <-l.stopCleanup:
			return
		case <-ticker.C:
			l.mu.Lock()
			now := time.Now()
			for k, b := range l.buckets {
				if now.Sub(b.lastRefill) > 10*time.Minute {
					delete(l.buckets, k)
				}
			}
			l.mu.Unlock()
		}
	}
}
