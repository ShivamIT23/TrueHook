"use client";

import { Moon, Sun } from "lucide-react";
import * as React from "react";
import { cn } from "../../lib/utils";
import { Button } from "./button";

export type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme, event?: React.MouseEvent | MouseEvent) => void;
  toggleTheme: (event?: React.MouseEvent | MouseEvent) => void;
  mounted: boolean;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "truehook_theme";

export const VIEW_TRANSITION_INK_STYLES = `
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
::view-transition-old(root) {
  z-index: 1;
}
::view-transition-new(root) {
  z-index: 999;
  -webkit-mask-image: url('/ink.png');
  mask-image: url('/ink.png');
  -webkit-mask-size: 2500% 100%;
  mask-size: 2500% 100%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  animation: ink-reveal 0.85s steps(24) forwards;
}
@keyframes ink-reveal {
  0% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
  100% {
    -webkit-mask-position: 100% 0%;
    mask-position: 100% 0%;
  }
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-new(root) {
    animation: none;
    -webkit-mask-image: none;
    mask-image: none;
  }
}
`;

export function ThemeScript() {
  const scriptContent = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var theme=t==="dark"||t==="light"?t:(d?"dark":"light");if(theme==="dark"){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})()`;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: scriptContent }} />
      <style dangerouslySetInnerHTML={{ __html: VIEW_TRANSITION_INK_STYLES }} />
    </>
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>("light");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY) as Theme | null;
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        if (savedTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } else {
        const isDark = document.documentElement.classList.contains("dark");
        setThemeState(isDark ? "dark" : "light");
      }
    } catch {
      // DOM access not available
    }

    // Preload ink transition sprite for instant playback on toggle
    try {
      const img = new Image();
      img.src = "/ink.png";
    } catch {
      // Preload failed silently
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        applyTheme(e.newValue);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const applyTheme = React.useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
    try {
      if (nextTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem(STORAGE_KEY, nextTheme);
      document.cookie = `${STORAGE_KEY}=${nextTheme}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Storage access failed
    }
  }, []);

  const setThemeWithTransition = React.useCallback(
    (nextTheme: Theme) => {
      if (nextTheme === theme) return;

      if (
        typeof document === "undefined" ||
        !("startViewTransition" in document) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        applyTheme(nextTheme);
        return;
      }

      (document as any).startViewTransition(() => {
        applyTheme(nextTheme);
      });
    },
    [theme, applyTheme]
  );

  const toggleTheme = React.useCallback(() => {
    setThemeWithTransition(theme === "dark" ? "light" : "dark");
  }, [theme, setThemeWithTransition]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: setThemeWithTransition,
        toggleTheme,
        mounted,
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: VIEW_TRANSITION_INK_STYLES }} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) {
    return {
      theme: "light" as Theme,
      setTheme: () => {},
      toggleTheme: () => {},
      mounted: true,
    };
  }
  return context;
}

export interface ThemeToggleProps extends React.ComponentProps<typeof Button> {
  showLabel?: boolean;
}

export function ThemeToggle({
  className,
  showLabel = false,
  variant = "outline",
  size,
  onClick,
  ...props
}: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();

  const resolvedSize = size ?? (showLabel ? "default" : "icon");

  if (!mounted) {
    return (
      <Button
        type="button"
        variant={variant}
        size={resolvedSize}
        disabled
        aria-hidden="true"
        className={cn("opacity-60", className)}
        {...props}
      >
        <span className="h-4 w-4" />
        {showLabel && <span className="truncate">Theme</span>}
      </Button>
    );
  }

  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant={variant}
      size={resolvedSize}
      onClick={(e) => {
        toggleTheme(e);
        onClick?.(e);
      }}
      data-sound="click"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={className}
      {...props}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/button:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/button:-rotate-12" />
      )}
      {showLabel && (
        <span className="truncate">{isDark ? "Light mode" : "Dark mode"}</span>
      )}
    </Button>
  );
}
