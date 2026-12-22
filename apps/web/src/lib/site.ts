export const SITE_NAME = "TrueHook";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://truehook.opnixlabs.com"
).replace(/\/+$/, "");

export const DOCS_URL = (
  process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.truehook.opnixlabs.com"
).replace(/\/+$/, "");

export const DASHBOARD_URL = (
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "https://dashboard.truehook.opnixlabs.com"
).replace(/\/+$/, "");

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://truehook-backend.shivam-gupta.in"
).replace(/\/+$/, "");

export const SITE_DESCRIPTION =
  "Developer-first outbound webhook delivery platform. Guaranteed at-least-once delivery, SSRF protection, HMAC-SHA256 signatures, durable jitter retries, and real-time delivery observability.";

export const SITE_KEYWORDS = [
  "webhook infrastructure",
  "outbound webhooks",
  "webhook delivery platform",
  "HMAC-SHA256 webhook signatures",
  "webhook retries",
  "exponential backoff jitter",
  "at-least-once delivery",
  "SSRF protection",
  "NATS JetStream",
  "developer webhooks",
  "webhook replay",
  "TrueHook",
];

export const SITE_CONTACT_EMAIL = "support@truehook.dev";
export const SITE_GITHUB_URL = "https://github.com/ShivamIT23/TrueHook";
