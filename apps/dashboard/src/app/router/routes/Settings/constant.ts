export const DEFAULT_SETTINGS = {
  timeoutSeconds: "15",
  maxRetries: "5",
  consecutiveThreshold: "10",
  emailAlerts: true,
  weeklyDigest: false,
};

export const SECURITY_FEATURES = [
  {
    title: "HMAC-SHA256 Payload Signing",
    description:
      "All dispatches include a SHA256 signature calculated with your endpoint signing secret.",
  },
  {
    title: "SSRF Destination Validation",
    description:
      "Loopback (127.0.0.0/8), private LANs, and cloud metadata targets are permanently blocked.",
  },
  {
    title: "Exponential Backoff with Jitter",
    description:
      "Retries use randomized backoff to avoid thundering-herd overload on recovery.",
  },
];
