package server

import (
	"fmt"
	"net"
	"net/http"
	"strings"

	"github.com/ShivamIT23/TrueHook/backend/packages/common/response"
	"github.com/ShivamIT23/TrueHook/backend/packages/ratelimit"
)

// RateLimit returns an HTTP middleware that enforces rate limiting per client IP, User ID, or API Key.
func RateLimit(limiter *ratelimit.Limiter, burst int) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			key := extractRateLimitKey(r)

			allowed, remaining, retryAfter := limiter.Allow(key)

			w.Header().Set("X-RateLimit-Limit", fmt.Sprintf("%d", burst))
			w.Header().Set("X-RateLimit-Remaining", fmt.Sprintf("%d", remaining))

			if !allowed {
				w.Header().Set("Retry-After", fmt.Sprintf("%d", retryAfter))
				w.Header().Set("X-RateLimit-Reset", fmt.Sprintf("%d", retryAfter))
				response.Fail(w, http.StatusTooManyRequests, "Too many requests. Rate limit exceeded.", nil, "RATE_LIMIT_EXCEEDED")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func extractRateLimitKey(r *http.Request) string {
	// 1. If authenticated user exists in context
	if userID, ok := GetUserID(r.Context()); ok {
		return "user:" + userID.String()
	}

	// 2. If API Key is present in headers
	apiKey := r.Header.Get("X-API-Key")
	if apiKey == "" {
		authHeader := r.Header.Get("Authorization")
		if strings.HasPrefix(strings.ToLower(authHeader), "bearer th_live_") {
			apiKey = strings.TrimSpace(authHeader[7:])
		}
	}
	if apiKey != "" {
		return "api_key:" + apiKey
	}

	// 3. Fallback to IP address
	forwarded := r.Header.Get("X-Forwarded-For")
	if forwarded != "" {
		parts := strings.Split(forwarded, ",")
		return "ip:" + strings.TrimSpace(parts[0])
	}

	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil {
		return "ip:" + host
	}

	return "ip:" + r.RemoteAddr
}
