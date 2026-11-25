# Retry Mechanism & Backoff Policy

TrueHook guarantees **at-least-once delivery** with an exponential backoff policy and randomized jitter to prevent synchronized retry storms against customer servers.

---

## 1. Backoff Schedule

TrueHook implements progressive exponential backoff with **+/- 20% randomized jitter**:

| Attempt | Base Delay | Jitter Range (+/- 20%) |
| :--- | :--- | :--- |
| **Attempt 1** | Immediate | 0s |
| **Attempt 2** | 10 seconds | 8s – 12s |
| **Attempt 3** | 1 minute | 48s – 72s |
| **Attempt 4** | 5 minutes | 4m – 6m |
| **Attempt 5** | 30 minutes | 24m – 36m |
| **Attempt 6** | 2 hours | 1.6h – 2.4h |
| **Attempt 7+**| 6 hours | 4.8h – 7.2h |

Default maximum attempt threshold is **5 attempts** before a delivery transitions to terminal `failed` state.

---

## 2. Retryable vs. Non-Retryable Conditions

The worker categorizes delivery outcomes to avoid wasting attempts on permanent client errors:

| HTTP Status / Condition | Category | Action |
| :--- | :--- | :--- |
| `2xx` (200, 201, 204) | Success | Terminal `success`, attempt logged |
| `429 Too Many Requests` | Retryable | Backoff with jitter, retry scheduled |
| `5xx` (500, 502, 503, 504) | Retryable | Backoff with jitter, retry scheduled |
| Network timeout / DNS dropped | Retryable | Backoff with jitter, retry scheduled |
| `400 Bad Request` | Permanent Client Error | Terminal `failed`, no retry |
| `401 Unauthorized` | Permanent Client Error | Terminal `failed`, no retry |
| `403 Forbidden` | Permanent Client Error | Terminal `failed`, no retry |
| `404 Not Found` | Permanent Client Error | Terminal `failed`, no retry |
| `410 Gone` | Permanent Client Error | Terminal `failed`, no retry |
| `422 Unprocessable Entity` | Permanent Client Error | Terminal `failed`, no retry |

---

## 3. Concurrency-Safe Retry Scheduling

1. Deliveries in `retrying` status specify `next_attempt_at`.
2. When `next_attempt_at <= NOW()`, the retry scheduler claims eligible rows in batches using PostgreSQL `FOR UPDATE SKIP LOCKED`.
3. The claim immediately transitions `status = 'delivering'`, preventing duplicate picks across multiple worker nodes.
4. If NATS enqueueing succeeds, the job enters the delivery queue. If enqueueing fails, the job reverts to `retrying` for the next sweep.
