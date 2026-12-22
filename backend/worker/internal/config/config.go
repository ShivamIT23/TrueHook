package config

import (
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type WorkerConfig struct {
	POSTGRES_USER     string
	POSTGRES_PASSWORD string
	POSTGRES_DB       string
	DATABASE_URL      string
	SQLC_AUTH_TOKEN   string
	NATS_URL          string
	GoProd            bool
}

// CommonConfig is an alias for Config
type CommonConfig = WorkerConfig

var WorkerConfig *WorkerConfig

// LoadEnv loads .env from common relative paths
func LoadEnv() {
	for _, envPath := range []string{".env", "../.env", "../../.env", "../../../.env", "../../../../.env"} {
		if err := godotenv.Load(envPath); err == nil {
			break
		}
	}
}

// LoadConfig loads common configurations shared across services
func LoadConfig() *Config {
	LoadEnv()

	postgresUser := GetEnv("POSTGRES_USER", "postgres")
	postgresPassword := GetEnv("POSTGRES_PASSWORD", "postgres")
	postgresDB := GetEnv("POSTGRES_DB", "postgres")

	defaultDBURL := "postgres://" + postgresUser + ":" + postgresPassword + "@localhost:5432/" + postgresDB + "?sslmode=disable"
	dbURL := GetEnv("DATABASE_URL", defaultDBURL)

	sqlcAuthToken := GetEnv("SQLC_AUTH_TOKEN", "niobvsoibdvs")

	natsURL := GetEnv("NATS_URL", "nats://localhost:4222")

	// GO_PROD check: true -> production mode; false -> development mode
	goProdStr := strings.ToLower(GetEnv("GO_PROD", "false"))
	goProd := goProdStr == "true" || goProdStr == "1" || goProdStr == "yes"

	WorkerConfig = &WorkerConfig{
		POSTGRES_USER:     postgresUser,
		POSTGRES_PASSWORD: postgresPassword,
		POSTGRES_DB:       postgresDB,
		DATABASE_URL:      dbURL,
		SQLC_AUTH_TOKEN:   sqlcAuthToken,
		NATS_URL:          natsURL,
		GoProd:            goProd,
	}

	return WorkerConfig
}

func GetEnv(key, fallback string) string {
	if val, ok := os.LookupEnv(key); ok && val != "" {
		return val
	}
	return fallback
}

func getEnv(key, fallback string) string {
	return GetEnv(key, fallback)
}
