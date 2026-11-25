export function TrueHookLogo({
  badge = "ADMIN",
  className = "",
  theme,
}: {
  badge?: string;
  className?: string;
  theme?: "light" | "dark";
}) {
  const isExplicitLight = theme === "light";
  const isExplicitDark = theme === "dark";

  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`}>
      {/* Light mode logo: crisp icon + typography */}
      {!isExplicitDark && (
        <div className={`flex items-center gap-2 ${isExplicitLight ? "flex" : "dark:hidden"}`}>
          <img
            src="/small-logo-black.png"
            alt="TrueHook"
            className="h-8 w-8 object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-[#010412] font-sans antialiased">
            TrueHook
          </span>
        </div>
      )}

      {/* Dark mode logo: crisp white icon + typography */}
      {!isExplicitLight && (
        <div className={`items-center gap-2 ${isExplicitDark ? "flex" : "hidden dark:flex"}`}>
          <img
            src="/small-logo-white.png"
            alt="TrueHook"
            className="h-8 w-8 object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-[#F3EEE3] font-sans antialiased">
            TrueHook
          </span>
        </div>
      )}

      {badge && (
        <span className="rounded bg-[#D9541E]/20 border border-[#D9541E]/40 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#D9541E] uppercase">
          {badge}
        </span>
      )}
    </div>
  );
}
