package httpclient

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	DefaultRequestTimeout = 15 * time.Second
	MaxResponseBodyBytes  = 64 * 1024 // 64 KB maximum response body recorded
	MaxRedirects          = 3
)

var (
	ErrSSRFBlocked     = errors.New("destination IP is blocked by SSRF protection policy")
	ErrTooManyRedirect = errors.New("too many redirects encountered")
	ErrInvalidURL      = errors.New("invalid endpoint URL")
)

// ResponseSummary captures the execution results of an outgoing webhook HTTP attempt.
type ResponseSummary struct {
	StatusCode      int
	DurationMs      int32
	ResponseBody    string
	ResponseHeaders map[string]string
	ErrorMessage    string
}

// IsPrivateOrBlockedIP checks if an IP belongs to loopback, private RFC1918,
// link-local, cloud metadata (169.254.169.254), or unspecified ranges.
func IsPrivateOrBlockedIP(ip net.IP) bool {
	if ip == nil {
		return true
	}

	// Canonicalize IPv4-mapped IPv6 addresses (e.g. ::ffff:127.0.0.1 -> 127.0.0.1)
	if ip4 := ip.To4(); ip4 != nil {
		ip = ip4
	}

	// 1. Loopback addresses (127.0.0.0/8, ::1)
	if ip.IsLoopback() {
		return true
	}

	// 2. Unspecified addresses (0.0.0.0, ::)
	if ip.IsUnspecified() {
		return true
	}

	// 3. Link-local addresses (169.254.0.0/16, fe80::/10)
	if ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() {
		return true
	}

	// 4. Cloud Metadata explicitly (169.254.169.254)
	if ip.Equal(net.ParseIP("169.254.169.254")) {
		return true
	}

	// 5. Standard private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, fc00::/7)
	if ip.IsPrivate() {
		return true
	}

	// 6. Multicast
	if ip.IsMulticast() {
		return true
	}

	return false
}

// ValidateTargetURL performs a pre-flight DNS and address check against SSRF.
func ValidateTargetURL(ctx context.Context, rawURL string) error {
	parsed, err := url.ParseRequestURI(rawURL)
	if err != nil {
		return ErrInvalidURL
	}

	if parsed.Scheme != "http" && parsed.Scheme != "https" {
		return fmt.Errorf("%w: only http and https schemes are permitted", ErrInvalidURL)
	}

	host := parsed.Hostname()
	if host == "" {
		return ErrInvalidURL
	}

	// If host is a direct IP
	if directIP := net.ParseIP(host); directIP != nil {
		if IsPrivateOrBlockedIP(directIP) {
			return fmt.Errorf("%w: %s", ErrSSRFBlocked, directIP.String())
		}
		return nil
	}

	// Resolve host via DNS
	resolver := net.DefaultResolver
	ips, err := resolver.LookupIPAddr(ctx, host)
	if err != nil {
		return fmt.Errorf("DNS lookup failed for %s: %w", host, err)
	}

	if len(ips) == 0 {
		return fmt.Errorf("no IP addresses resolved for host %s", host)
	}

	for _, ipAddr := range ips {
		if IsPrivateOrBlockedIP(ipAddr.IP) {
			return fmt.Errorf("%w: host %s resolves to blocked address %s", ErrSSRFBlocked, host, ipAddr.IP.String())
		}
	}

	return nil
}

// NewSSRFSafeTransport builds an http.Transport that resolves and validates destination IPs
// on every connection to prevent DNS rebinding attacks and access to private networks.
func NewSSRFSafeTransport(dialTimeout time.Duration) *http.Transport {
	if dialTimeout <= 0 {
		dialTimeout = 5 * time.Second
	}

	dialer := &net.Dialer{
		Timeout:   dialTimeout,
		KeepAlive: 30 * time.Second,
	}

	return &http.Transport{
		DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
			host, port, err := net.SplitHostPort(addr)
			if err != nil {
				return nil, err
			}

			// Resolve host
			ips, err := net.DefaultResolver.LookupIPAddr(ctx, host)
			if err != nil {
				return nil, fmt.Errorf("DNS resolution failed: %w", err)
			}

			if len(ips) == 0 {
				return nil, errors.New("no IP addresses resolved for destination")
			}

			// Validate all resolved IPs
			var safeIP net.IP
			for _, ipAddr := range ips {
				if IsPrivateOrBlockedIP(ipAddr.IP) {
					return nil, fmt.Errorf("%w: %s", ErrSSRFBlocked, ipAddr.IP.String())
				}
				if safeIP == nil {
					safeIP = ipAddr.IP
				}
			}

			// Connect directly to the verified IP to prevent DNS rebinding
			targetAddr := net.JoinHostPort(safeIP.String(), port)
			return dialer.DialContext(ctx, network, targetAddr)
		},
		TLSHandshakeTimeout:   dialTimeout,
		ResponseHeaderTimeout: dialTimeout * 2,
		MaxIdleConns:          100,
		IdleConnTimeout:       90 * time.Second,
		DisableCompression:    false,
	}
}

// NewSSRFSafeClient creates an http.Client configured with SSRF protection,
// strict timeouts, and safe redirect validation.
func NewSSRFSafeClient(timeout time.Duration) *http.Client {
	if timeout <= 0 {
		timeout = DefaultRequestTimeout
	}

	transport := NewSSRFSafeTransport(5 * time.Second)

	client := &http.Client{
		Transport: transport,
		Timeout:   timeout,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= MaxRedirects {
				return ErrTooManyRedirect
			}
			// Re-validate target URL on redirect
			if err := ValidateTargetURL(req.Context(), req.URL.String()); err != nil {
				return fmt.Errorf("redirect blocked by SSRF policy: %w", err)
			}
			return nil
		},
	}

	return client
}

// SanitizeHeaders filters out sensitive headers before logging.
func SanitizeHeaders(headers http.Header) map[string]string {
	safe := make(map[string]string)
	for k, v := range headers {
		lower := strings.ToLower(k)
		if lower == "authorization" || lower == "cookie" || lower == "set-cookie" ||
			strings.Contains(lower, "token") || strings.Contains(lower, "key") || strings.Contains(lower, "secret") {
			safe[k] = "[REDACTED]"
		} else {
			safe[k] = strings.Join(v, ", ")
		}
	}
	return safe
}

// ExecuteRequest performs the HTTP request and securely extracts the bounded response.
func ExecuteRequest(ctx context.Context, client *http.Client, req *http.Request) *ResponseSummary {
	start := time.Now()
	summary := &ResponseSummary{
		ResponseHeaders: make(map[string]string),
	}

	req = req.WithContext(ctx)
	resp, err := client.Do(req)
	duration := time.Since(start)
	summary.DurationMs = int32(duration.Milliseconds())

	if err != nil {
		summary.ErrorMessage = err.Error()
		return summary
	}
	defer resp.Body.Close()

	summary.StatusCode = resp.StatusCode
	summary.ResponseHeaders = SanitizeHeaders(resp.Header)

	// Read body with limit
	limitedReader := io.LimitReader(resp.Body, MaxResponseBodyBytes)
	bodyBytes, readErr := io.ReadAll(limitedReader)
	if readErr != nil {
		summary.ErrorMessage = fmt.Sprintf("error reading response body: %v", readErr)
	} else {
		summary.ResponseBody = string(bodyBytes)
	}

	return summary
}
