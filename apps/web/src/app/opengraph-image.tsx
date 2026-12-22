import { ImageResponse } from "next/og";

export const alt =
  "TrueHook — Reliable, secure, and observable webhook delivery infrastructure";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#f3eee3",
        color: "#010412",
        padding: "64px 72px",
        border: "12px solid #010412",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              backgroundColor: "#010412",
              color: "#f3eee3",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            TH
          </div>
          <span style={{ fontSize: "32px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            TrueHook
          </span>
        </div>
        <div
          style={{
            display: "flex",
            padding: "8px 18px",
            border: "2px solid #d9541e",
            color: "#d9541e",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Webhook Infrastructure
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            fontSize: "62px",
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            maxWidth: "980px",
          }}
        >
          Outbound Webhooks for Your Customers. Zero Complications.
        </div>
        <div
          style={{
            fontSize: "26px",
            lineHeight: 1.4,
            color: "#010412b3",
            maxWidth: "920px",
          }}
        >
          At-least-once delivery, HMAC-SHA256 signatures, SSRF protection, and
          durable jitter retries built on Go, PostgreSQL & NATS JetStream.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #01041226",
          paddingTop: "24px",
          fontSize: "20px",
          color: "#01041299",
        }}
      >
        <span>truehook.opnixlabs.com</span>
        <span style={{ color: "#d9541e", fontWeight: 700 }}>
          At-Least-Once • HMAC-SHA256 • SSRF Shield
        </span>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
