package server

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRequestIDMiddleware(t *testing.T) {
	// 1. When no header provided, generates a new UUID
	handler := RequestID(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reqID := GetRequestID(r.Context())
		if reqID == "" {
			t.Error("expected non-empty request ID in context")
		}
		w.WriteHeader(http.StatusOK)
	}))

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	handler.ServeHTTP(rec, req)

	generated := rec.Header().Get(HeaderRequestID)
	if generated == "" {
		t.Fatal("expected X-Request-ID response header to be set")
	}

	// 2. When header is provided by client, echoes the existing ID
	rec2 := httptest.NewRecorder()
	req2 := httptest.NewRequest(http.MethodGet, "/test", nil)
	req2.Header.Set(HeaderRequestID, "custom-trace-id-12345")
	handler.ServeHTTP(rec2, req2)

	if rec2.Header().Get(HeaderRequestID) != "custom-trace-id-12345" {
		t.Errorf("expected echoed ID 'custom-trace-id-12345', got: %s", rec2.Header().Get(HeaderRequestID))
	}
}

func TestSecurityHeadersMiddleware(t *testing.T) {
	handlerProd := SecurityHeaders(true)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	handlerProd.ServeHTTP(rec, req)

	if rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Error("expected X-Content-Type-Options: nosniff")
	}
	if rec.Header().Get("X-Frame-Options") != "DENY" {
		t.Error("expected X-Frame-Options: DENY")
	}
	if rec.Header().Get("Strict-Transport-Security") == "" {
		t.Error("expected Strict-Transport-Security in production")
	}
}
