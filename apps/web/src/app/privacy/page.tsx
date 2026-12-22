import type { Metadata } from "next";
import { PrivacyContent } from "@/modules/legal/PrivacyContent";

const DESCRIPTION =
  "Learn how TrueHook protects your account credentials, ephemerally processes webhook payloads, and upholds zero payload monetization.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: DESCRIPTION,
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy — TrueHook",
    description: DESCRIPTION,
    url: "/privacy",
  },
  twitter: {
    title: "Privacy Policy — TrueHook",
    description: DESCRIPTION,
  },
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
