# Queue & Worker Architecture

TrueHook uses **NATS JetStream** combined with the **Transactional Outbox Pattern** to achieve high-throughput, horizontally-scalable, at-least-once webhook delivery.

---

## 1. Architecture Overview

```mermaid
flowchart TD
    API[TrueHook REST API] -->|1. Ingest Event| DB[(PostgreSQL)]
    API -->|2. Try Direct Publish| NATS[NATS JetStream: WEBHOOK_DELIVERIES]
    API -.->|Fallback on Broker Downtime| OutboxTable[(outbox Table)]

    OutboxWorker[Transactional Outbox Worker] -->|FOR UPDATE SKIP LOCKED| OutboxTable
    OutboxWorker -->|Drains to| NATS

    NATS -->|Pull Consumer: delivery-worker| DeliveryPool[Delivery Worker Pool]
    DeliveryPool -->|HMAC-SHA256 Signed HTTP POST| ClientEndpoint[Customer Webhook Endpoint]
    
    DeliveryPool -->|Record Attempt & Outcome| DB

    RetryScheduler[Retry Scheduler Worker] -->|FOR UPDATE SKIP LOCKED| DB
    RetryScheduler -->|Re-enqueue Eligible Retries| NATS

    CircuitBreaker[Circuit Breaker Worker] -->|Trip Dead Endpoints| DB
    Pruner[Data Retention Worker] -->|Purge Old Attempts & Outbox| DB
```

---

## 2. Worker Subsystems

TrueHook runs a coordinated suite of background workers inside a bounded concurrency engine with graceful shutdown:

### A. Delivery Dispatcher Worker (`internal/delivery/worker.go`)
- **Queue**: NATS JetStream stream `WEBHOOK_DELIVERIES` (subject `webhooks.deliver`), durable consumer `delivery-worker`.
- **Bounded Concurrency**: Uses Go semaphore channels (default `10` workers per instance).
- **Security**: Pre-dial DNS resolution, SSRF validation blocking private/loopback/cloud metadata ranges, and DNS-pinning to prevent rebinding attacks.
- **Payload Signing**: Signs each webhook payload using HMAC-SHA256 (`TrueHook-Signature: v1,<hex>`, timestamp header, delivery and event IDs).
- **Attempt Recording**: Every HTTP attempt records status code, request duration in ms, sanitized headers, and bounded response body (up to 64KB).

### B. Concurrency-Safe Retry Claim Worker (`internal/retry/worker.go`)
- **Elimination of Race Conditions**: Multi-replica deployments avoid duplicate dispatches using PostgreSQL atomic CTE `FOR UPDATE SKIP LOCKED`:
```sql
WITH claimable AS (
  SELECT deliv.id
  FROM deliveries deliv
  WHERE deliv.status = 'retrying'
    AND deliv.next_attempt_at <= $1
  ORDER BY deliv.next_attempt_at ASC
  LIMIT $2
  FOR UPDATE SKIP LOCKED
)
UPDATE deliveries d
SET status = 'delivering'
FROM claimable c
WHERE d.id = c.id
RETURNING d.id, d.event_id, d.endpoint_id, d.status, d.attempts;
```
- Claimed jobs are pushed to NATS JetStream; if publishing fails, status reverts cleanly to `retrying`.

### C. Transactional Outbox Worker (`internal/outbox/worker.go`)
- **Zero Event Loss Guarantee**: If NATS JetStream undergoes maintenance or experiences a network blip, `api` writes delivery messages to the PostgreSQL `outbox` table in the same transaction as the event.
- The `OutboxWorker` periodically sweeps unpublished records with `FOR UPDATE SKIP LOCKED`, publishes them to JetStream, and stamps `published_at = NOW()`.

### D. Data Retention & Pruning Worker (`internal/pruner/worker.go`)
- **Database Scalability**: At millions of deliveries, `delivery_attempts`, `outbox`, and deduplication tables consume immense disk space.
- The Pruner automatically purges:
  - Delivery attempts older than `30 days` (configurable)
  - Published outbox records older than `24 hours`
  - Processed deduplication markers older than `7 days`

### E. Endpoint Circuit Breaker Worker (`internal/circuitbreaker/worker.go`)
- **Destination Health Protection**: Protects TrueHook worker pools and customer servers from cascading failure loops.
- If an endpoint fails repeatedly (default: `>= 20` consecutive permanent failures with zero successes within a 1-hour window), the Circuit Breaker trips the endpoint to `enabled = false` and logs an alert.
