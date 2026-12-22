import type { Metadata } from "next";
import { RefundContent } from "@/modules/legal/RefundContent";

const DESCRIPTION =
  "Learn about TrueHook's 14-day money-back guarantee, SLA downtime credits, and cancellation terms.";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: DESCRIPTION,
  alternates: {
    canonical: "/refund",
  },
  openGraph: {
    title: "Refund Policy — TrueHook",
    description: DESCRIPTION,
    url: "/refund",
  },
  twitter: {
    title: "Refund Policy — TrueHook",
    description: DESCRIPTION,
  },
};

export default function RefundPage() {
  return <RefundContent />;
}
