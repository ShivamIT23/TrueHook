package main

import (
	"fmt"
	"os"

	"github.com/ShivamIT23/TrueHook/backend/api/internal/openapi"
)

func main() {
	api := openapi.NewSpec(nil)
	b, err := api.OpenAPI().MarshalJSON()
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to marshal OpenAPI spec: %v\n", err)
		os.Exit(1)
	}
	os.Stdout.Write(b)
}
