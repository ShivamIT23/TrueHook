package httpclient

import (
	"context"
	"net"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestIsPrivateOrBlockedIP(t *testing.T) {
	tests := []struct {
		name      string
		ipStr     string
		isBlocked bool
	}{
		{"IPv4 Loopback", "127.0.0.1", true},
		{"IPv4 Loopback 127.0.0.2", "127.0.0.2", true},
		{"IPv6 Loopback", "::1", true},
		{"RFC1918 10.x", "10.0.0.1", true},
		{"RFC1918 172.16.x", "172.16.0.1", true},
		{"RFC1918 192.168.x", "192.168.1.1", true},
		{"Cloud Metadata", "169.254.169.254", true},
		{"Link Local 169.254.1.1", "169.254.1.1", true},
		{"Unspecified 0.0.0.0", "0.0.0.0", true},
		{"Public Cloudflare DNS", "1.1.1.1", false},
		{"Public Google DNS", "8.8.8.8", false},
		{"Public Quad9 DNS", "9.9.9.9", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ip := net.ParseIP(tt.ipStr)
			if ip == nil {
				t.Fatalf("failed to parse IP: %s", tt.ipStr)
			}
			blocked := IsPrivateOrBlockedIP(ip)
			if blocked != tt.isBlocked {
				t.Errorf("IP %s expected blocked=%v, got=%v", tt.ipStr, tt.isBlocked, blocked)
			}
		})
	}
}

func TestValidateTargetURL(t *testing.T) {
	ctx := context.Background()

	// 1. Direct private IP
	err := ValidateTargetURL(ctx, "http://127.0.0.1:8080/webhook")
	if err == nil {
		t.Fatal("expected 127.0.0.1 to be blocked by ValidateTargetURL")
	}

	// 2. Direct metadata IP
	err = ValidateTargetURL(ctx, "http://169.254.169.254/latest/meta-data")
	if err == nil {
		t.Fatal("expected 169.254.169.254 to be blocked by ValidateTargetURL")
	}

	// 3. Invalid scheme
	err = ValidateTargetURL(ctx, "ftp://example.com/webhook")
	if err == nil {
		t.Fatal("expected non-http(s) scheme to fail")
	}

	// 4. Invalid URL format
	err = ValidateTargetURL(ctx, "not-a-valid-url")
	if err == nil {
		t.Fatal("expected invalid URL string to fail")
	}
}

func TestSanitizeHeaders(t *testing.T) {
	h := http.Header{}
	h.Set("Authorization", "Bearer secret-token-123")
	h.Set("Cookie", "session_id=xyz")
	h.Set("X-Api-Key", "th_live_secret")
	h.Set("Content-Type", "application/json")
	h.Set("User-Agent", "TrueHook-Worker")

	sanitized := SanitizeHeaders(h)

	if sanitized["Authorization"] != "[REDACTED]" {
		t.Errorf("expected Authorization to be redacted, got: %s", sanitized["Authorization"])
	}
	if sanitized["Cookie"] != "[REDACTED]" {
		t.Errorf("expected Cookie to be redacted, got: %s", sanitized["Cookie"])
	}
	if sanitized["X-Api-Key"] != "[REDACTED]" {
		t.Errorf("expected X-Api-Key to be redacted, got: %s", sanitized["X-Api-Key"])
	}
	if sanitized["Content-Type"] != "application/json" {
		t.Errorf("expected Content-Type to remain untouched, got: %s", sanitized["Content-Type"])
	}
}

func TestExecuteRequest(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"received":true}`))
	}))
	defer server.Close()

	client := server.Client() // uses standard loopback-allowed transport for local test server
	req, err := http.NewRequestWithContext(context.Background(), "POST", server.URL, nil)
	if err != nil {
		t.Fatalf("failed to create request: %v", err)
	}

	summary := ExecuteRequest(context.Background(), client, req)
	if summary.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", summary.StatusCode)
	}
	if summary.ResponseBody != `{"received":true}` {
		t.Errorf("expected response body {\"received\":true}, got %s", summary.ResponseBody)
	}
}
