package server

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/ShivamIT23/TrueHook/backend/packages/ratelimit"
)

func TestRateLimitMiddleware(t *testing.T) {
	// 2 requests allowed burst
	limiter := ratelimit.NewLimiter(1.0, 2, 1*time.Minute)
	defer limiter.Close()

	handler := RateLimit(limiter, 2)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	}))

	// 1st request -> 200 OK
	req1 := httptest.NewRequest(http.MethodGet, "/test", nil)
	req1.RemoteAddr = "192.0.2.1:1234"
	rec1 := httptest.NewRecorder()
	handler.ServeHTTP(rec1, req1)
	if rec1.Code != http.StatusOK {
		t.Fatalf("req1: expected status 200, got %d", rec1.Code)
	}
	if rec1.Header().Get("X-RateLimit-Remaining") != "1" {
		t.Errorf("req1: expected remaining 1, got %s", rec1.Header().Get("X-RateLimit-Remaining"))
	}

	// 2nd request -> 200 OK
	req2 := httptest.NewRequest(http.MethodGet, "/test", nil)
	req2.RemoteAddr = "192.0.2.1:1234"
	rec2 := httptest.NewRecorder()
	handler.ServeHTTP(rec2, req2)
	if rec2.Code != http.StatusOK {
		t.Fatalf("req2: expected status 200, got %d", rec2.Code)
	}

	// 3rd request -> 429 Too Many Requests
	req3 := httptest.NewRequest(http.MethodGet, "/test", nil)
	req3.RemoteAddr = "192.0.2.1:1234"
	rec3 := httptest.NewRecorder()
	handler.ServeHTTP(rec3, req3)
	if rec3.Code != http.StatusTooManyRequests {
		t.Fatalf("req3: expected status 429, got %d", rec3.Code)
	}
	if rec3.Header().Get("Retry-After") == "" {
		t.Error("req3: expected Retry-After header to be present")
	}
}
