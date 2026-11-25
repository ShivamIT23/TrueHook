import type { Metadata } from "next";
import { HomeContent } from "@/modules/home/HomeContent";

export const metadata: Metadata = {
  title: "TrueHook — Outbound Webhooks for Your Customers. Zero Complications.",
  description:
    "Developer-first outbound webhook delivery platform. Guaranteed at-least-once delivery, SSRF protection, HMAC-SHA256 signatures, and automatic jitter retries.",
};

export default function HomePage() {
  return <HomeContent />;
}
