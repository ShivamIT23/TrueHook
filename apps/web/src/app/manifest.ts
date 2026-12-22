import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Webhook Infrastructure Platform`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee3",
    theme_color: "#d9541e",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/small-logo-black.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/small-logo-white.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
