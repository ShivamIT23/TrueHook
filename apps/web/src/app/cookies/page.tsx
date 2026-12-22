import type { Metadata } from "next";
import { CookiesContent } from "@/modules/legal/CookiesContent";

const DESCRIPTION =
  "Learn about the strictly necessary browser storage keys TrueHook uses for authentication, workspace selection, and display preferences—with zero ad or tracking cookies.";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: DESCRIPTION,
  alternates: {
    canonical: "/cookies",
  },
  openGraph: {
    title: "Cookie Policy — TrueHook",
    description: DESCRIPTION,
    url: "/cookies",
  },
  twitter: {
    title: "Cookie Policy — TrueHook",
    description: DESCRIPTION,
  },
};

export default function CookiesPage() {
  return <CookiesContent />;
}
