# Rate Limiting Specification

TrueHook applies token-bucket rate limiting to protect public APIs, webhook ingestion endpoints, and backend databases against traffic spikes and denial of service.

---

## 1. Rate Limiting Policy

- **Algorithm**: Thread-safe Token Bucket with automatic stale key eviction.
- **Default Limit**: 50 requests/second with a burst capacity of 100 requests.
- **Key Resolution Hierarchy**:
  1. **User ID**: If authenticated via JWT token (`user:<user_id>`).
  2. **API Key**: If authenticated via `X-API-Key` or `Authorization: Bearer th_live_...` (`api_key:<api_key>`).
  3. **Client IP**: Fallback to client remote IP address or `X-Forwarded-For` (`ip:<client_ip>`).

---

## 2. Response Headers

Every HTTP response includes standard rate limit headers:

| Header | Description |
| :--- | :--- |
| `X-RateLimit-Limit` | Maximum burst capacity allowed in the current bucket |
| `X-RateLimit-Remaining` | Remaining tokens available for immediate requests |
| `X-RateLimit-Reset` | Estimated seconds until tokens are replenished |
| `Retry-After` | (Present only on `429 Too Many Requests`) Recommended seconds to wait before retrying |

---

## 3. Rate Limit Exceeded Response (`429 Too Many Requests`)

When the token bucket is exhausted, TrueHook responds immediately with status code `429`:

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Retry-After: 2
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 2

{
  "status": false,
  "message": "Too many requests. Rate limit exceeded.",
  "error_code": "RATE_LIMIT_EXCEEDED",
  "data": null
}
```
