package openapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestNewSpecServesOpenAPIJSON(t *testing.T) {
	mux := http.NewServeMux()
	api := NewSpec(mux)
	if api == nil {
		t.Fatal("expected non-nil huma.API")
	}

	req := httptest.NewRequest(http.MethodGet, "/openapi.json", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d: %s", rec.Code, rec.Body.String())
	}

	var doc map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &doc); err != nil {
		t.Fatalf("expected valid OpenAPI JSON: %v", err)
	}

	if doc["openapi"] == nil {
		t.Fatal("expected openapi version field in spec")
	}

	paths, ok := doc["paths"].(map[string]any)
	if !ok || len(paths) == 0 {
		t.Fatal("expected non-empty paths in OpenAPI spec")
	}

	requiredPaths := []string{
		"/api/v1/api",
		"/api/v1/application/create",
		"/api/v1/application/{application_id}/endpoint/create",
		"/api/v1/application/{application_id}/events",
		"/api/v1/application/{application_id}/deliveries",
	}
	for _, p := range requiredPaths {
		if _, exists := paths[p]; !exists {
			t.Errorf("expected path %q in OpenAPI spec", p)
		}
	}
}
