package signature

import (
	"strings"
	"testing"
	"time"
)

func TestSignAndVerify(t *testing.T) {
	secret := "whsec_test_secret_1234567890abcdef"
	msgID := "msg_test_001"
	timestamp := time.Now().UTC().Unix()
	payload := []byte(`{"event":"user.created","id":"usr_123"}`)

	sig, err := Sign(secret, msgID, timestamp, payload)
	if err != nil {
		t.Fatalf("unexpected sign error: %v", err)
	}

	if !strings.HasPrefix(sig, "v1,") {
		t.Fatalf("expected signature prefix 'v1,', got: %s", sig)
	}

	// Verify valid signature
	err = Verify(secret, msgID, timestamp, payload, sig, 5*time.Minute)
	if err != nil {
		t.Fatalf("expected verification to pass, got: %v", err)
	}

	// Verify tampered payload fails
	tamperedPayload := []byte(`{"event":"user.created","id":"usr_999"}`)
	err = Verify(secret, msgID, timestamp, tamperedPayload, sig, 5*time.Minute)
	if err == nil {
		t.Fatal("expected tampered payload verification to fail")
	}

	// Verify wrong secret fails
	err = Verify("whsec_wrong_secret", msgID, timestamp, payload, sig, 5*time.Minute)
	if err == nil {
		t.Fatal("expected wrong secret verification to fail")
	}

	// Verify wrong msgID fails
	err = Verify(secret, "msg_different", timestamp, payload, sig, 5*time.Minute)
	if err == nil {
		t.Fatal("expected wrong msgID verification to fail")
	}

	// Verify expired timestamp fails
	oldTimestamp := time.Now().Add(-10 * time.Minute).Unix()
	oldSig, _ := Sign(secret, msgID, oldTimestamp, payload)
	err = Verify(secret, msgID, oldTimestamp, payload, oldSig, 5*time.Minute)
	if err != ErrTimestampExpired {
		t.Fatalf("expected ErrTimestampExpired, got: %v", err)
	}

	// Verify empty secret error
	_, err = Sign("", msgID, timestamp, payload)
	if err != ErrEmptySecret {
		t.Fatalf("expected ErrEmptySecret, got: %v", err)
	}
}
