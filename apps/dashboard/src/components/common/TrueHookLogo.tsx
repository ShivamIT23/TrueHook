import { useTheme } from "@truehook/ui/components/ui/theme-toggle";

export function TrueHookLogo({
  badge,
  className = "",
  theme: explicitTheme,
}: {
  badge?: string;
  className?: string;
  theme?: "light" | "dark";
}) {
  let isDark = false;
  try {
    const themeContext = useTheme();
    isDark = (explicitTheme || themeContext.theme) === "dark";
  } catch {
    isDark =
      (explicitTheme ||
        (typeof document !== "undefined" &&
          document.documentElement.classList.contains("dark")
          ? "dark"
          : "light")) === "dark";
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={isDark ? "/logo_dark.png" : "/logo1.png"}
        alt="TrueHook"
        width={130}
        height={32}
        className="h-8 w-auto object-contain"
        onError={(e) => {
          // Fallback to logo.png if logo_dark or logo1 fails
          const target = e.currentTarget;
          if (target.src.endsWith("logo_dark.png")) {
            target.src = "/logo1.png";
          } else if (target.src.endsWith("logo1.png")) {
            target.src = "/logo.png";
          }
        }}
      />

      {badge && (
        <span className="rounded-none bg-destructive/20 border border-destructive/40 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-destructive uppercase">
          {badge}
        </span>
      )}
    </div>
  );
}
