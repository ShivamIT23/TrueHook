package signature

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"
)

const (
	HeaderWebhookID        = "TrueHook-Id"
	HeaderWebhookTimestamp = "TrueHook-Timestamp"
	HeaderWebhookSignature = "TrueHook-Signature"

	DefaultTolerance = 5 * time.Minute
)

var (
	ErrInvalidSignature   = errors.New("invalid webhook signature")
	ErrTimestampExpired   = errors.New("webhook timestamp is expired or too far in the future")
	ErrInvalidHeaderFormat = errors.New("invalid signature header format")
	ErrEmptySecret        = errors.New("signing secret cannot be empty")
)

// Sign computes the HMAC-SHA256 signature for a webhook payload.
// Format: ${msgID}.${timestamp}.${payload}
// Output: v1,<hex_encoded_signature>
func Sign(secret, msgID string, timestamp int64, payload []byte) (string, error) {
	if strings.TrimSpace(secret) == "" {
		return "", ErrEmptySecret
	}

	mac := hmac.New(sha256.New, []byte(secret))
	toSign := fmt.Sprintf("%s.%d.%s", msgID, timestamp, string(payload))
	mac.Write([]byte(toSign))
	sigHex := hex.EncodeToString(mac.Sum(nil))

	return fmt.Sprintf("v1,%s", sigHex), nil
}

// Verify verifies an incoming webhook signature using constant-time comparison
// and validates that the timestamp falls within the allowed tolerance window.
func Verify(secret, msgID string, timestamp int64, payload []byte, signatureHeader string, tolerance time.Duration) error {
	if tolerance <= 0 {
		tolerance = DefaultTolerance
	}

	// 1. Verify timestamp is within tolerance (replay attack protection)
	eventTime := time.Unix(timestamp, 0)
	now := time.Now().UTC()
	diff := now.Sub(eventTime)
	if diff < 0 {
		diff = -diff
	}
	if diff > tolerance {
		return ErrTimestampExpired
	}

	// 2. Parse signature header (expects "v1,<hex>")
	parts := strings.Split(signatureHeader, ",")
	if len(parts) != 2 || parts[0] != "v1" {
		return ErrInvalidHeaderFormat
	}
	receivedHex := strings.TrimSpace(parts[1])

	// 3. Compute expected signature
	expectedHeader, err := Sign(secret, msgID, timestamp, payload)
	if err != nil {
		return err
	}
	expectedHex := strings.TrimPrefix(expectedHeader, "v1,")

	// 4. Constant-time comparison
	if subtle.ConstantTimeCompare([]byte(receivedHex), []byte(expectedHex)) != 1 {
		return ErrInvalidSignature
	}

	return nil
}

// FormatTimestamp returns current UTC timestamp as Unix seconds.
func FormatTimestamp(t time.Time) int64 {
	return t.UTC().Unix()
}

// ParseTimestamp parses a timestamp string into an int64.
func ParseTimestamp(tsStr string) (int64, error) {
	return strconv.ParseInt(strings.TrimSpace(tsStr), 10, 64)
}
