package crypto

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"strings"
)

const (
	EncryptedPrefix = "enc_"
	NonceLength     = 12 // 96 bits standard for AES-GCM
)

var (
	ErrInvalidCiphertext = errors.New("invalid or corrupted encrypted secret")
	ErrEmptyKey          = errors.New("encryption key cannot be empty")
)

// deriveKey standardizes any key string into a 32-byte (256-bit) AES key.
func deriveKey(keyStr string) ([]byte, error) {
	trimmed := strings.TrimSpace(keyStr)
	if trimmed == "" {
		return nil, ErrEmptyKey
	}

	// If it's a 64-character hex string (32 bytes)
	if len(trimmed) == 64 {
		if keyBytes, err := hex.DecodeString(trimmed); err == nil {
			return keyBytes, nil
		}
	}

	// Otherwise, hash key string with SHA-256 to produce an exact 32-byte key
	hash := sha256.Sum256([]byte(trimmed))
	return hash[:], nil
}

// Encrypt encrypts plaintext using AES-256-GCM and returns a hex string prefixed with "enc_".
func Encrypt(plaintext, keyStr string) (string, error) {
	if plaintext == "" {
		return "", nil
	}

	key, err := deriveKey(keyStr)
	if err != nil {
		return "", err
	}

	block, err := aes.NewCipher(key)
	if err != nil {
		return "", fmt.Errorf("failed to create AES cipher: %w", err)
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", fmt.Errorf("failed to create GCM block: %w", err)
	}

	nonce := make([]byte, NonceLength)
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return "", fmt.Errorf("failed to generate nonce: %w", err)
	}

	sealed := gcm.Seal(nil, nonce, []byte(plaintext), nil)

	// Combine nonce + ciphertext
	combined := append(nonce, sealed...)
	return fmt.Sprintf("%s%s", EncryptedPrefix, hex.EncodeToString(combined)), nil
}

// Decrypt decrypts an "enc_" prefixed string using AES-256-GCM.
// If the input string is not prefixed with "enc_", it returns the plaintext directly
// for transparent backward compatibility with legacy unencrypted secrets.
func Decrypt(ciphertext, keyStr string) (string, error) {
	if ciphertext == "" {
		return "", nil
	}

	// Backward compatibility: if not encrypted with enc_ prefix, return as-is
	if !strings.HasPrefix(ciphertext, EncryptedPrefix) {
		return ciphertext, nil
	}

	key, err := deriveKey(keyStr)
	if err != nil {
		return "", err
	}

	rawHex := strings.TrimPrefix(ciphertext, EncryptedPrefix)
	combined, err := hex.DecodeString(rawHex)
	if err != nil || len(combined) < NonceLength {
		return "", ErrInvalidCiphertext
	}

	block, err := aes.NewCipher(key)
	if err != nil {
		return "", fmt.Errorf("failed to create AES cipher: %w", err)
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", fmt.Errorf("failed to create GCM block: %w", err)
	}

	nonce := combined[:NonceLength]
	actualCiphertext := combined[NonceLength:]

	plaintextBytes, err := gcm.Open(nil, nonce, actualCiphertext, nil)
	if err != nil {
		return "", fmt.Errorf("%w: decryption failed", ErrInvalidCiphertext)
	}

	return string(plaintextBytes), nil
}
