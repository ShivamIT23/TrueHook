import type { Metadata } from "next";
import { AboutContent } from "@/modules/about/AboutContent";

const DESCRIPTION =
  "Learn why we built TrueHook, our architecture principles, and our commitment to dependable webhook delivery.";

export const metadata: Metadata = {
  title: "About Us",
  description: DESCRIPTION,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us — TrueHook",
    description: DESCRIPTION,
    url: "/about",
  },
  twitter: {
    title: "About Us — TrueHook",
    description: DESCRIPTION,
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
