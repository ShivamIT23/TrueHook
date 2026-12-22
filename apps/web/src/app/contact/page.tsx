import type { Metadata } from "next";
import { ContactSection } from "@/modules/contact/ContactSection";

const DESCRIPTION =
  "Get in touch with TrueHook for developer support, enterprise inquiries, security audits, and billing requests.";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: DESCRIPTION,
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Support — TrueHook",
    description: DESCRIPTION,
    url: "/contact",
  },
  twitter: {
    title: "Contact & Support — TrueHook",
    description: DESCRIPTION,
  },
};

export default function ContactPage() {
  return <ContactSection />;
}
