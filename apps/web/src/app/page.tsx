import type { Metadata } from "next";
import { HomeContent } from "@/modules/home/HomeContent";

const TITLE =
  "TrueHook — Outbound Webhooks for Your Customers. Zero Complications.";
const DESCRIPTION =
  "Developer-first outbound webhook delivery platform. Guaranteed at-least-once delivery, SSRF protection, HMAC-SHA256 signatures, and automatic jitter retries.";

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function HomePage() {
  return <HomeContent />;
}
