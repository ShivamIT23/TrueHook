# Webhook Signatures

TrueHook cryptographically signs every outgoing webhook payload using HMAC-SHA256 to allow recipient servers to verify authenticity, payload integrity, and guard against replay attacks.

---

## 1. Signature Format

Every outgoing HTTP webhook request dispatched by TrueHook includes the following headers:

| Header Name | Description | Example |
| :--- | :--- | :--- |
| `TrueHook-Id` | Unique UUID of the delivery attempt | `3fa85f64-5717-4562-b3fc-2c963f66afa6` |
| `TrueHook-Event-Id` | Unique UUID of the published event | `a1b2c3d4-e5f6-7890-abcd-ef1234567890` |
| `TrueHook-Event` | Registered event type name | `user.signup` |
| `TrueHook-Timestamp` | Unix epoch timestamp (seconds) when signed | `1700000000` |
| `TrueHook-Signature` | Versioned HMAC-SHA256 signature (`v1,<hex>`) | `v1,4a1f...b92e` |

---

## 2. Signature Calculation

The signature is computed over the concatenated string:

$$\text{SignedContent} = \text{event\_id} + "." + \text{timestamp} + "." + \text{raw\_json\_payload}$$

The signature is then generated using HMAC with the SHA-256 hash function:

$$\text{Signature} = \text{HMAC-SHA256}(\text{endpoint\_secret}, \text{SignedContent})$$

The final header value is prefixed with `v1,`:
```
TrueHook-Signature: v1,<hex_encoded_signature>
```

---

## 3. Recipient Verification Flow (Example in Go)

```go
package main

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

func VerifyTrueHookSignature(secret, eventID, tsStr, signatureHeader string, payload []byte, tolerance time.Duration) error {
	ts, err := strconv.ParseInt(tsStr, 10, 64)
	if err != nil {
		return errors.New("invalid timestamp")
	}

	// 1. Prevent replay attacks
	if time.Since(time.Unix(ts, 0)).Abs() > tolerance {
		return errors.New("timestamp expired")
	}

	// 2. Parse signature header
	parts := strings.Split(signatureHeader, ",")
	if len(parts) != 2 || parts[0] != "v1" {
		return errors.New("invalid signature format")
	}

	// 3. Compute expected signature
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(fmt.Sprintf("%s.%d.%s", eventID, ts, string(payload))))
	expected := hex.EncodeToString(mac.Sum(nil))

	// 4. Constant-time comparison
	if subtle.ConstantTimeCompare([]byte(parts[1]), []byte(expected)) != 1 {
		return errors.New("signature mismatch")
	}

	return nil
}
```
