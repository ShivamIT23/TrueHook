import { ApiReferenceReact } from "@scalar/api-reference-react";
import "@scalar/api-reference-react/style.css";
import { useTheme } from "@truehook/ui/components/ui/theme-toggle";
import { useEffect } from "react";
import { DocsShell } from "@/components/layout/DocsShell";
import openapiSpec from "@/openapi.json";

export function ReferenceRoute() {
  const { theme } = useTheme();

  useEffect(() => {
    document.title = "OpenAPI 3.1 Reference | TrueHook Docs";

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Interactive OpenAPI 3.1 API reference for TrueHook webhook infrastructure powered by Scalar.",
      );
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", "https://docs.truehook.opnixlabs.com/reference");
    }
  }, []);

  return (
    <DocsShell>
      <div
        className={`min-h-[calc(100vh-3.5rem)] bg-background ${
          theme === "dark" ? "dark-mode" : "light-mode"
        }`}
      >
        <ApiReferenceReact
          key={theme}
          configuration={{
            content: openapiSpec,
            theme: "default",
            darkMode: theme === "dark",
            hideDarkModeToggle: true,
            defaultHttpClient: {
              targetKey: "shell",
              clientKey: "curl",
            },
          }}
        />
      </div>
    </DocsShell>
  );
}
