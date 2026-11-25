package crypto

import (
	"strings"
	"testing"
)

func TestEncryptDecryptCycle(t *testing.T) {
	key := "my-super-secret-master-key-32bytes!!"
	plaintext := "whsec_0123456789abcdef0123456789abcdef"

	encrypted, err := Encrypt(plaintext, key)
	if err != nil {
		t.Fatalf("unexpected encrypt error: %v", err)
	}

	if !strings.HasPrefix(encrypted, "enc_") {
		t.Fatalf("expected encrypted secret to start with 'enc_', got: %s", encrypted)
	}

	decrypted, err := Decrypt(encrypted, key)
	if err != nil {
		t.Fatalf("unexpected decrypt error: %v", err)
	}

	if decrypted != plaintext {
		t.Fatalf("expected decrypted '%s', got '%s'", plaintext, decrypted)
	}
}

func TestBackwardCompatibilityPlaintext(t *testing.T) {
	key := "my-key"
	legacySecret := "whsec_legacy_plaintext_secret_123"

	// If secret does NOT start with "enc_", Decrypt should return it untouched
	decrypted, err := Decrypt(legacySecret, key)
	if err != nil {
		t.Fatalf("unexpected error on legacy secret: %v", err)
	}

	if decrypted != legacySecret {
		t.Fatalf("expected legacy secret to return untouched, got: %s", decrypted)
	}
}

func TestDecryptWithWrongKey(t *testing.T) {
	key1 := "key-number-one-123456789012345678"
	key2 := "key-number-two-123456789012345678"
	plaintext := "whsec_sensitive_webhook_secret"

	encrypted, _ := Encrypt(plaintext, key1)
	_, err := Decrypt(encrypted, key2)
	if err == nil {
		t.Fatal("expected decryption to fail with wrong key")
	}
}
