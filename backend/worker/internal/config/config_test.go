package config

import (
	"os"
	"testing"
)

func TestApiLoadConfig(t *testing.T) {
	// Set mock environment variables
	os.Setenv("POSTGRES_USER", "api_user")
	os.Setenv("POSTGRES_PASSWORD", "api_pass")
	os.Setenv("POSTGRES_DB", "api_db")
	os.Setenv("DATABASE_URL", "postgres://api_user:api_pass@api_host:5432/api_db?sslmode=disable")
	os.Setenv("NATS_URL", "nats://127.0.0.1:4222")
	os.Setenv("GO_PROD", "true")
	os.Setenv("SQLC_AUTH_TOKEN", "mock_sqlc_token")

	defer func() {
		os.Unsetenv("POSTGRES_USER")
		os.Unsetenv("POSTGRES_PASSWORD")
		os.Unsetenv("POSTGRES_DB")
		os.Unsetenv("DATABASE_URL")
		os.Unsetenv("GO_PROD")
		os.Unsetenv("NATS_URL")
		os.Unsetenv("SQLC_AUTH_TOKEN")
	}()

	cfg := LoadConfig()

	// Check API-unique configs

	// Check common configs inherited from root config
	if cfg.POSTGRES_USER != "api_user" {
		t.Errorf("expected POSTGRES_USER api_user, got %s", cfg.POSTGRES_USER)
	}
	if cfg.POSTGRES_PASSWORD != "api_pass" {
		t.Errorf("expected POSTGRES_PASSWORD api_pass, got %s", cfg.POSTGRES_PASSWORD)
	}
	if cfg.POSTGRES_DB != "api_db" {
		t.Errorf("expected POSTGRES_DB api_db, got %s", cfg.POSTGRES_DB)
	}
	if cfg.DATABASE_URL != "postgres://api_user:api_pass@api_host:5432/api_db?sslmode=disable" {
		t.Errorf("unexpected DATABASE_URL: %s", cfg.DATABASE_URL)
	}
	if !cfg.GoProd {
		t.Errorf("expected GoProd true, got %v", cfg.GoProd)
	}
	if cfg.SQLC_AUTH_TOKEN != "mock_sqlc_token" {
		t.Errorf("expected SQLC_AUTH_TOKEN mock_sqlc_token, got %s", cfg.SQLC_AUTH_TOKEN)
	}
}
