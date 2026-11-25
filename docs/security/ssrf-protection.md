# SSRF (Server-Side Request Forgery) Protection

TrueHook delivers webhooks to arbitrary public HTTPS/HTTP URLs supplied by developers. Without robust egress controls, malicious users could probe or compromise internal infrastructure, cloud metadata services, and local cluster networks.

---

## 1. Threat Vectors Addressed

1. **Cloud Metadata Exploitation**: Calling `http://169.254.169.254/latest/meta-data/` to extract IAM instance credentials or cloud provider configuration tokens.
2. **Local Loopback Scanning**: Calling `http://127.0.0.1:5432` or `http://localhost:6379` to interact with local databases or message brokers.
3. **Private Intranet Traversal**: Hitting RFC1918 addresses (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) to exploit internal microservices.
4. **DNS Rebinding Attacks**: Returning a public IP during registration or pre-flight check, then returning `127.0.0.1` when the worker dials the connection.
5. **Malicious Redirects**: Directing an initial request to an allowed public domain that responds with `302 Found` to an internal address.

---

## 2. Protection Implementation (`packages/httpclient`)

TrueHook implements multi-layered SSRF protection:

### Dial-Time Inspection & Pinning
- Destination hostnames are resolved through DNS immediately before socket creation.
- Every resolved IPv4 and IPv6 address is evaluated against blocked ranges:
  - Loopback (`127.0.0.0/8`, `::1`)
  - Private RFC1918 (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`)
  - Link-Local and Cloud Metadata (`169.254.0.0/16`, `169.254.169.254`, `fe80::/10`)
  - Unspecified / Broadcast (`0.0.0.0`, `::`)
- The dialer connects **directly to the verified IP** rather than re-resolving the hostname, preventing DNS rebinding.

### Redirect Inspection
- Automated HTTP redirects are restricted to a maximum of 3 hops.
- Every redirect destination URL is evaluated through the SSRF validation policy before the redirect request is initiated.

### Egress Limits
- Request timeout: 15 seconds.
- Response body limit: 64 KB (using `io.LimitReader`) to prevent memory exhaustion from slow/large responses.
- Header sanitization: Sensitive headers (`Authorization`, `Cookie`, `X-Api-Key`) are redacted before attempt logs are persisted.
