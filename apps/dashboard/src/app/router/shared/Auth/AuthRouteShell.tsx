"use client";

import { useEffect, type ReactNode } from "react";
import { BackgroundSVG } from "@/components/background/BackgroundSVG";

interface AuthRouteShellProps {
  children: ReactNode;
}

export function AuthRouteShell({ children }: AuthRouteShellProps) {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => {
      try {
        const saved = localStorage.getItem("truehook_theme");
        if (saved === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } catch {
        document.documentElement.classList.remove("dark");
      }
    };
  }, []);

  return (
    <main className="dark relative isolate min-h-screen overflow-hidden bg-[#010412] px-4 text-[#F3EEE3]">
      <BackgroundSVG />
      {children}
    </main>
  );
}
