import { ApiReferenceReact } from "@scalar/api-reference-react";
import "@scalar/api-reference-react/style.css";
import { useTheme } from "@truehook/ui/components/ui/theme-toggle";
import { DocsShell } from "@/components/layout/DocsShell";
import openapiSpec from "@/openapi.json";

export function ReferenceRoute() {
  const { theme } = useTheme();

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
