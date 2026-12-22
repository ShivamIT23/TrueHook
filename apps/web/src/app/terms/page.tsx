import type { Metadata } from "next";
import { TermsContent } from "@/modules/legal/TermsContent";

const DESCRIPTION =
  "Review the terms of service, acceptable use policy, and delivery semantics governing the TrueHook webhook platform.";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: DESCRIPTION,
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms and Conditions — TrueHook",
    description: DESCRIPTION,
    url: "/terms",
  },
  twitter: {
    title: "Terms and Conditions — TrueHook",
    description: DESCRIPTION,
  },
};

export default function TermsPage() {
  return <TermsContent />;
}
