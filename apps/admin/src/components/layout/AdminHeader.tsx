import { LogOut, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/providers/AuthProvider";
import { TrueHookLogo } from "@/components/common/TrueHookLogo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { AdminUser } from "@/lib/types";

interface AdminHeaderProps {
  user: AdminUser | null;
  onToggleMobileSidebar?: () => void;
  showLogo?: boolean;
}

export function AdminHeader({
  user,
  onToggleMobileSidebar,
  showLogo = true,
}: AdminHeaderProps) {
  const { signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full shrink-0 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-13.75 w-full items-center justify-between px-4 sm:px-6 lg:px-8 py-2">
        {/* Top-Left: Mobile Menu Toggle & Optional Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onToggleMobileSidebar && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onToggleMobileSidebar}
              className="md:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </Button>
          )}

          {showLogo && (
            <Link to="/overview" className="flex items-center gap-2.5 shrink-0">
              <TrueHookLogo badge="ADMIN" />
            </Link>
          )}
        </div>

        {/* Operator Profile, Theme Toggle & Sign Out */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {user && (
            <div className="hidden sm:flex flex-col text-right pl-3 border-l border-border">
              <span className="text-xs font-medium text-foreground">
                {user.name || "Operator"}
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">
                {user.email}
              </span>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={signOut}
            className="h-8 gap-1.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
