export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideCodeSnippet {
  title: string;
  language: string;
  code: string;
}

export interface GuideSection {
  heading: string;
  body: string[];
  bullets?: string[];
  table?: GuideTable;
  code?: GuideCodeSnippet[];
  callout?: {
    title: string;
    text: string;
  };
}

export interface GuidePage {
  slug: string;
  category: string;
  title: string;
  summary: string;
  sections: GuideSection[];
}

export const GUIDES: GuidePage[] = [
  {
    slug: "/",
    category: "Getting Started",
    title: "TrueHook Developer Documentation",
    summary:
      "Reliable, at-least-once webhook delivery infrastructure with HMAC-SHA256 signatures, durable PostgreSQL + NATS JetStream retries, idempotency, and real-time delivery observability.",
    sections: [
      {
        heading: "Architecture & Core Concepts",
        body: [
          "TrueHook separates event ingestion from asynchronous delivery so your API never blocks on slow or failing customer endpoints.",
        ],
        bullets: [
          "Application: A logical workspace or service that owns event types, endpoints, and events.",
          "Event Type: A named schema/category (e.g. order.created, invoice.paid) that endpoints subscribe to.",
          "Endpoint: A customer HTTPS URL validated against SSRF rules with its own HMAC-SHA256 signing secret.",
          "Event: A single immutable payload published by your backend.",
          "Delivery: A per-endpoint delivery task generated from an event (one event can fan out to many deliveries).",
          "Attempt: An individual HTTP POST request executed by the delivery worker, recording status, headers, body, and duration.",
        ],
      },
      {
        heading: "5-Minute Quickstart",
        body: [
          "1. Generate an API key in the TrueHook Dashboard under Developer API.",
          "2. Create an Application and Event Type, and register at least one Webhook Endpoint.",
          "3. Publish an event with your th_live_... API key:",
        ],
        code: [
          {
            title: "Publish your first webhook event",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/events" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: th_live_your_api_key_here" \\
  -H "Idempotency-Key: evt_quickstart_001" \\
  -d '{
    "event_type_id": "<EVENT_TYPE_ID>",
    "payload": {
      "order_id": "ord_12345",
      "total": 4900,
      "currency": "usd"
    }
  }'`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/authentication",
    category: "Authentication",
    title: "API Key Authentication",
    summary:
      "Authenticate server-to-server event publishing requests using th_live_... API keys or user session JWTs.",
    sections: [
      {
        heading: "Generating an API Key",
        body: [
          "API keys are managed from the Developer API page in the TrueHook Dashboard (/developer-api) or via the API key management endpoints using a user JWT.",
          "Auto-generated keys use the prefix th_live_ followed by 48 hex characters (24 cryptographically random bytes).",
        ],
        callout: {
          title: "Keep API keys secret",
          text: "Never expose th_live_... API keys in browser JavaScript, mobile apps, or public repositories. Store them in server environment variables and rotate them immediately if compromised.",
        },
      },
      {
        heading: "Sending Your API Key",
        body: [
          "TrueHook's dual-authentication middleware (RequireAuthOrAPIKey) accepts API keys on event publishing and retrieval endpoints via either header:",
        ],
        table: {
          headers: ["Header", "Format", "Recommended For"],
          rows: [
            ["X-API-Key", "X-API-Key: th_live_...", "Server-to-server integrations"],
            ["Authorization", "Authorization: Bearer th_live_...", "Standard Bearer clients"],
            ["Authorization (JWT)", "Authorization: Bearer <jwt>", "Dashboard & management APIs"],
          ],
        },
        code: [
          {
            title: "Authenticate with X-API-Key",
            language: "bash",
            code: `curl -X GET "http://localhost:5000/api/v1/application/<APPLICATION_ID>/events" \\
  -H "X-API-Key: th_live_your_api_key_here"`,
          },
          {
            title: "Authenticate with Bearer token",
            language: "bash",
            code: `curl -X GET "http://localhost:5000/api/v1/application/<APPLICATION_ID>/events" \\
  -H "Authorization: Bearer th_live_your_api_key_here"`,
          },
        ],
      },
      {
        heading: "API Key Credits & Management",
        body: [
          "Each authenticated API key request increments api_credits_used on the key record so you can monitor usage per key in the Developer API dashboard. You can regenerate or revoke keys at any time.",
        ],
      },
    ],
  },
  {
    slug: "/guides/applications",
    category: "Core Resources",
    title: "Creating Applications",
    summary:
      "Applications isolate event types, webhook endpoints, signing secrets, and delivery logs per product or environment.",
    sections: [
      {
        heading: "Create an Application",
        body: [
          "Every webhook resource in TrueHook belongs to an Application. Create separate applications for staging and production or for distinct services.",
        ],
        code: [
          {
            title: "POST /api/v1/application/create",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/create" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <USER_JWT>" \\
  -d '{
    "name": "Billing Service (Prod)",
    "description": "Handles subscription and invoice webhook events",
    "logo_url": "https://example.com/logo.png"
  }'`,
          },
          {
            title: "201 Created Response",
            language: "json",
            code: `{
  "status": true,
  "message": "Application created successfully",
  "data": {
    "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "name": "Billing Service (Prod)",
    "description": "Handles subscription and invoice webhook events",
    "created_at": "2026-11-30T09:15:00Z"
  },
  "error": null
}`,
          },
        ],
      },
      {
        heading: "Application Endpoints",
        body: ["Available management operations for applications:"],
        table: {
          headers: ["Method", "Path", "Description"],
          rows: [
            ["POST", "/api/v1/application/create", "Create a new application"],
            ["GET", "/api/v1/application", "List all applications for the user"],
            ["GET", "/api/v1/application/{id}", "Get a single application by ID"],
            ["PUT", "/api/v1/application/{id}", "Update application name/description"],
            ["DELETE", "/api/v1/application/{id}", "Delete an application and its resources"],
          ],
        },
      },
    ],
  },
  {
    slug: "/guides/endpoints",
    category: "Core Resources",
    title: "Registering Webhook Endpoints",
    summary:
      "Register customer webhook URLs, subscribe them to specific event types, and manage HMAC signing secrets.",
    sections: [
      {
        heading: "Create a Webhook Endpoint",
        body: [
          "Endpoints receive HTTP POST deliveries whenever an event matching their subscribed event_type_ids is published.",
          "If you omit secret_encrypted, TrueHook automatically generates a secure signing secret and stores it encrypted at rest.",
        ],
        code: [
          {
            title: "POST /api/v1/application/{application_id}/endpoint/create",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/endpoint/create" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <USER_JWT>" \\
  -d '{
    "url": "https://webhooks.customer.com/truehook",
    "event_type_ids": ["<EVENT_TYPE_ID>"]
  }'`,
          },
        ],
      },
      {
        heading: "SSRF Protection & URL Validation",
        body: [
          "TrueHook validates endpoint URLs both at registration time and at delivery time (including DNS revalidation and redirect checks):",
        ],
        bullets: [
          "Only HTTP and HTTPS schemes are permitted (HTTPS strongly recommended in production).",
          "Loopback addresses (127.0.0.0/8, ::1, localhost) are blocked.",
          "Private RFC 1918 / RFC 4193 ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, fc00::/7) are blocked.",
          "Link-local and cloud metadata IPs (169.254.169.254, fe80::/10) are blocked.",
        ],
      },
      {
        heading: "Rotating Signing Secrets",
        body: [
          "Rotate an endpoint's signing secret without downtime by calling the rotate-secret endpoint:",
        ],
        code: [
          {
            title: "POST /api/v1/application/{application_id}/endpoint/{endpoint_id}/rotate-secret",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/endpoint/<ENDPOINT_ID>/rotate-secret" \\
  -H "Authorization: Bearer <USER_JWT>"`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/events",
    category: "Core Resources",
    title: "Creating and Sending Events",
    summary:
      "Define event types and publish JSON payloads to trigger asynchronous fan-out deliveries across subscribed endpoints.",
    sections: [
      {
        heading: "1. Create an Event Type",
        body: [
          "Event types act as a contract for the events your application emits (for example: order.created, payment.failed).",
        ],
        code: [
          {
            title: "POST /api/v1/application/{application_id}/event-type/create",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/event-type/create" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <USER_JWT>" \\
  -d '{
    "name": "order.created",
    "description": "Emitted when a customer completes checkout"
  }'`,
          },
        ],
      },
      {
        heading: "2. Publish an Event",
        body: [
          "Publishing an event validates the JSON payload (up to 2 MB), persists the event in PostgreSQL, creates a Delivery record for every enabled endpoint subscribed to that event_type_id, and enqueues each delivery onto NATS JetStream.",
        ],
        code: [
          {
            title: "POST /api/v1/application/{application_id}/events",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/events" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: th_live_your_api_key_here" \\
  -d '{
    "event_type_id": "<EVENT_TYPE_ID>",
    "payload": {
      "order_id": "ord_98765",
      "customer_id": "cus_4421",
      "amount": 4900,
      "currency": "usd"
    }
  }'`,
          },
          {
            title: "201 Created Response",
            language: "json",
            code: `{
  "status": true,
  "message": "Event published successfully",
  "data": {
    "id": "e4a1f8c2-1122-4455-8899-aabbccddeeff",
    "application_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "event_type_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "event_type_name": "order.created",
    "payload": {
      "order_id": "ord_98765",
      "customer_id": "cus_4421",
      "amount": 4900,
      "currency": "usd"
    },
    "deliveries_count": 1,
    "created_at": "2026-11-30T09:20:00Z",
    "deliveries": [
      {
        "id": "d1112222-3333-4444-5555-666677778888",
        "endpoint_id": "f0001111-2222-3333-4444-555566667777",
        "endpoint_url": "https://webhooks.customer.com/truehook",
        "status": "pending",
        "attempts": 0,
        "created_at": "2026-11-30T09:20:00Z"
      }
    ]
  },
  "error": null
}`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/signatures",
    category: "Security",
    title: "Webhook Signature Verification",
    summary:
      "Verify that incoming webhook requests were sent by TrueHook and were not tampered with or replayed.",
    sections: [
      {
        heading: "Signature Headers",
        body: [
          "Every outgoing webhook HTTP POST request includes three TrueHook signature headers:",
        ],
        table: {
          headers: ["Header", "Example", "Description"],
          rows: [
            ["TrueHook-Id", "e4a1f8c2-1122-4455-8899-aabbccddeeff", "Stable unique event/message ID"],
            ["TrueHook-Timestamp", "1764494400", "UTC Unix timestamp (seconds)"],
            ["TrueHook-Signature", "v1,8f3a1c9d...", "Versioned HMAC-SHA256 hex digest"],
          ],
        },
      },
      {
        heading: "How the Signature Is Computed",
        body: [
          "TrueHook computes an HMAC-SHA256 digest using your endpoint's signing secret over the exact concatenation:",
        ],
        code: [
          {
            title: "Signed payload format",
            language: "text",
            code: `signed_content = "\${TrueHook-Id}.\${TrueHook-Timestamp}.\${raw_request_body}"
expected_sig   = "v1," + hex(hmac_sha256(endpoint_secret, signed_content))`,
          },
        ],
        callout: {
          title: "Replay Attack Protection",
          text: "Always verify that TrueHook-Timestamp is within 5 minutes (300 seconds) of your server's current UTC time, and always use a constant-time comparison function.",
        },
      },
      {
        heading: "Verification Examples",
        body: [
          "Use the raw, unparsed request body bytes when computing the HMAC. Re-serializing parsed JSON can alter whitespace or key ordering and break verification.",
        ],
        code: [
          {
            title: "Node.js / TypeScript",
            language: "typescript",
            code: `import crypto from "node:crypto";

export function verifyTrueHookSignature(
  secret: string,
  msgId: string,
  timestamp: string,
  rawBody: Buffer,
  signatureHeader: string,
  toleranceSeconds = 300,
): boolean {
  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return false;

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > toleranceSeconds) return false;

  const [version, receivedHex] = signatureHeader.split(",");
  if (version !== "v1" || !receivedHex) return false;

  const toSign = \`\${msgId}.\${ts}.\${rawBody.toString("utf8")}\`;
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(toSign)
    .digest("hex");

  const a = Buffer.from(receivedHex.trim(), "utf8");
  const b = Buffer.from(expectedHex, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`,
          },
          {
            title: "Go (using TrueHook signature package)",
            language: "go",
            code: `import (
	"io"
	"net/http"
	"github.com/ShivamIT23/TrueHook/backend/packages/signature"
)

func webhookHandler(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(r.Body)
	msgID := r.Header.Get(signature.HeaderWebhookID)
	ts, err := signature.ParseTimestamp(r.Header.Get(signature.HeaderWebhookTimestamp))
	sig := r.Header.Get(signature.HeaderWebhookSignature)

	if err != nil || signature.Verify(endpointSecret, msgID, ts, body, sig, signature.DefaultTolerance) != nil {
		http.Error(w, "invalid signature", http.StatusUnauthorized)
		return
	}
	w.WriteHeader(http.StatusOK)
}`,
          },
          {
            title: "Python",
            language: "python",
            code: `import hashlib, hmac, time

def verify_truehook_signature(secret: str, msg_id: str, timestamp: str, raw_body: bytes, sig_header: str, tolerance: int = 300) -> bool:
    ts = int(timestamp)
    if abs(time.time() - ts) > tolerance:
        return False

    parts = sig_header.split(",", 1)
    if len(parts) != 2 or parts[0] != "v1":
        return False

    to_sign = f"{msg_id}.{ts}.".encode("utf-8") + raw_body
    expected_hex = hmac.new(secret.encode("utf-8"), to_sign, hashlib.sha256).hexdigest()
    return hmac.compare_digest(parts[1].strip(), expected_hex)`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/retries",
    category: "Reliability",
    title: "Retry Policies",
    summary:
      "Durable exponential backoff with randomized jitter ensures transient downstream failures recover without thundering herds.",
    sections: [
      {
        heading: "Backoff Schedule & Max Attempts",
        body: [
          "By default, TrueHook attempts delivery up to 5 times (DefaultMaxAttempts = 5). Failed retryable deliveries enter the retrying state with a durable next_attempt_at timestamp in PostgreSQL.",
          "A dedicated retry scheduler polls PostgreSQL every 10 seconds using FOR UPDATE SKIP LOCKED and re-enqueues due deliveries onto NATS JetStream, guaranteeing safe horizontal scaling across worker replicas.",
        ],
        table: {
          headers: ["Attempt", "Base Delay", "With ±20% Jitter"],
          rows: [
            ["1 (initial)", "Immediate", "Immediate"],
            ["2", "10 seconds", "8s – 12s"],
            ["3", "60 seconds", "48s – 72s"],
            ["4", "5 minutes", "4m – 6m"],
            ["5 (final)", "30 minutes", "24m – 36m"],
          ],
        },
      },
      {
        heading: "Retryable vs Permanent Failures",
        body: [
          "TrueHook distinguishes transient errors from permanent client errors:",
        ],
        table: {
          headers: ["Condition", "Behavior", "Final Status (after exhaustion)"],
          rows: [
            ["HTTP 2xx", "Delivery succeeded", "success"],
            ["Network / TLS / Timeout", "Retryable", "retrying -> failed"],
            ["HTTP 408, 429, 5xx", "Retryable", "retrying -> failed"],
            ["HTTP 4xx (except 408, 429)", "Permanent failure (no retry)", "failed"],
          ],
        },
      },
    ],
  },
  {
    slug: "/guides/deliveries",
    category: "Observability",
    title: "Delivery Attempts and Logs",
    summary:
      "Inspect every HTTP attempt, response status, response body, duration, and manually replay failed deliveries.",
    sections: [
      {
        heading: "Delivery Lifecycle",
        body: [
          "Each delivery tracks its aggregate state (pending, success, retrying, failed) while each individual HTTP request is recorded as an immutable Attempt.",
        ],
        bullets: [
          "response_status: HTTP status code returned by the customer endpoint.",
          "response_body: Truncated response body for safe storage and diagnostics.",
          "request_headers: Filtered outgoing headers (excluding sensitive secrets).",
          "duration_ms: Round-trip request latency in milliseconds.",
          "error_message: Connection, DNS, SSRF, or timeout error reason if no HTTP response was received.",
        ],
      },
      {
        heading: "Inspecting & Replaying Deliveries",
        body: [
          "Query delivery details and attempts via the API, or trigger a manual replay using the exact same event ID and payload:",
        ],
        code: [
          {
            title: "Get delivery with attempt logs",
            language: "bash",
            code: `curl -X GET "http://localhost:5000/api/v1/application/<APPLICATION_ID>/deliveries/<DELIVERY_ID>" \\
  -H "Authorization: Bearer <USER_JWT>"`,
          },
          {
            title: "Replay a failed delivery",
            language: "bash",
            code: `curl -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/deliveries/<DELIVERY_ID>/replay" \\
  -H "Authorization: Bearer <USER_JWT>"`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/idempotency",
    category: "Reliability",
    title: "Idempotency",
    summary:
      "Prevent duplicate event publishing during network retries using the Idempotency-Key header.",
    sections: [
      {
        heading: "How Idempotency Works",
        body: [
          "Supply an Idempotency-Key HTTP header (or idempotency_key in the JSON body) when calling POST /api/v1/application/{application_id}/events.",
          "TrueHook enforces uniqueness on (application_id, idempotency_key) in PostgreSQL. If the same key is sent again for the same application, TrueHook does not create a new event or re-enqueue deliveries.",
        ],
        table: {
          headers: ["Request", "HTTP Status", "Response Header", "Behavior"],
          rows: [
            ["First request with key", "201 Created", "—", "Creates event & schedules deliveries"],
            ["Duplicate request with same key", "200 OK", "Idempotent-Replay: true", "Returns existing event without re-publishing"],
          ],
        },
        code: [
          {
            title: "Publish with Idempotency-Key",
            language: "bash",
            code: `curl -i -X POST "http://localhost:5000/api/v1/application/<APPLICATION_ID>/events" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: th_live_your_api_key_here" \\
  -H "Idempotency-Key: order_created_ord_98765" \\
  -d '{
    "event_type_id": "<EVENT_TYPE_ID>",
    "payload": { "order_id": "ord_98765" }
  }'`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/rate-limits",
    category: "Reliability",
    title: "Rate Limits",
    summary:
      "Token-bucket rate limiting protects API stability per authenticated user, API key, or client IP.",
    sections: [
      {
        heading: "Rate Limit Headers",
        body: [
          "Every API response includes rate limit headers so your client can back off gracefully before hitting limits (default burst: 100 requests).",
        ],
        table: {
          headers: ["Header", "Description"],
          rows: [
            ["X-RateLimit-Limit", "Maximum burst capacity for the current window"],
            ["X-RateLimit-Remaining", "Remaining requests available in the current bucket"],
            ["X-RateLimit-Reset", "Seconds until the rate limit resets (included on 429)"],
            ["Retry-After", "Seconds to wait before retrying (included on 429)"],
          ],
        },
      },
      {
        heading: "Handling 429 Too Many Requests",
        body: [
          "When you exceed the allowed rate, TrueHook responds with HTTP 429 and error code RATE_LIMIT_EXCEEDED:",
        ],
        code: [
          {
            title: "429 Rate Limit Response",
            language: "json",
            code: `{
  "status": false,
  "message": "Too many requests. Rate limit exceeded.",
  "data": null,
  "error": {
    "message": "Too many requests. Rate limit exceeded.",
    "detail": null,
    "code": "RATE_LIMIT_EXCEEDED"
  }
}`,
          },
        ],
      },
    ],
  },
  {
    slug: "/guides/error-codes",
    category: "Reference",
    title: "Error Codes",
    summary:
      "Consistent JSON error envelopes and machine-readable error codes returned by all TrueHook API endpoints.",
    sections: [
      {
        heading: "Standard Error Envelope",
        body: [
          "All TrueHook API errors follow a uniform JSON structure with status: false and a machine-readable error.code:",
        ],
        code: [
          {
            title: "Error Response Envelope",
            language: "json",
            code: `{
  "status": false,
  "message": "Application not found",
  "data": null,
  "error": {
    "message": "Application not found",
    "detail": null,
    "code": "APPLICATION_NOT_FOUND"
  }
}`,
          },
        ],
      },
      {
        heading: "Error Code Reference",
        body: ["Common error codes returned across TrueHook endpoints:"],
        table: {
          headers: ["Error Code", "HTTP Status", "Meaning"],
          rows: [
            ["UNAUTHORIZED", "401", "Missing, invalid, or expired JWT or API key"],
            ["INVALID_TOKEN", "401", "Malformed Authorization header"],
            ["INVALID_REQUEST_BODY", "400", "Malformed JSON request payload"],
            ["INVALID_ID", "400", "Path or body UUID is invalid"],
            ["INVALID_PAYLOAD", "400", "Event payload is missing or not valid JSON"],
            ["INVALID_API_KEY", "400", "Custom API key failed length/format validation"],
            ["INVALID_CREDITS", "400", "Credits value cannot be negative"],
            ["APPLICATION_NOT_FOUND", "404", "Application does not exist or is not owned by user"],
            ["EVENT_TYPE_NOT_FOUND", "404", "Event type does not exist for this application"],
            ["API_KEY_NOT_FOUND", "404", "API key record not found"],
            ["API_KEY_ALREADY_EXISTS", "409", "Duplicate API key collision"],
            ["RATE_LIMIT_EXCEEDED", "429", "Client exceeded request rate limit"],
            ["DEPENDENCY_UNHEALTHY", "503", "PostgreSQL or NATS dependency unavailable"],
            ["INTERNAL_ERROR", "500", "Unexpected server error"],
          ],
        },
      },
    ],
  },
];
