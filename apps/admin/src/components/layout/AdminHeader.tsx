import {
  Activity,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LogOut,
  Radio,
  Send,
  Tag,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { useAuth } from "@/app/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { AdminUser } from "@/lib/types";

interface AdminHeaderProps {
  user: AdminUser | null;
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const location = useLocation();
  const { signOut } = useAuth();
  const { applications, selectedAppId, setSelectedAppId, selectedApplication } =
    useAdminApp();
  const [isAppDropdownOpen, setIsAppDropdownOpen] = useState(false);

  const navLinks = [
    { to: "/overview", label: "Fleet & Health", icon: Activity },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/applications", label: "Applications", icon: Layers },
    { to: "/endpoints", label: "Endpoints", icon: Webhook },
    { to: "/events", label: "Events", icon: Send },
    { to: "/deliveries", label: "Deliveries", icon: Radio },
    { to: "/event-types", label: "Event Types", icon: Tag },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand & Badge */}
        <div className="flex items-center gap-4 lg:gap-6">
          <Link to="/overview" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-mono font-bold text-sm shadow-xs transition-transform duration-150 hover:scale-105">
              TH
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold tracking-tight text-foreground">
                TrueHook
              </span>
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/10 text-primary text-[10px] font-mono uppercase px-1.5 py-0.5 tracking-wider"
              >
                ADMIN
              </Badge>
            </div>
          </Link>

          {/* Application Scope Selector Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAppDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-md border border-border bg-canvas/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-all duration-150 hover:border-primary/50 hover:bg-canvas hover:scale-105 active:scale-[0.98] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="max-w-[140px] truncate sm:max-w-[180px]">
                {selectedApplication
                  ? selectedApplication.name
                  : "All Applications (Global)"}
              </span>
              <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
            </button>

            {isAppDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsAppDropdownOpen(false)}
                />
                <div className="absolute left-0 mt-2 z-50 w-72 rounded-lg border border-border bg-canvas p-1.5 shadow-xl">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border mb-1">
                    Select Scope
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAppId(null);
                      setIsAppDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded px-2.5 py-2 text-xs font-medium transition-colors ${
                      selectedAppId === null
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "text-foreground hover:bg-secondary2"
                    }`}
                  >
                    <span>All Applications (Global Fleet)</span>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      All
                    </Badge>
                  </button>

                  <div className="max-h-60 overflow-y-auto mt-1 space-y-0.5 custom-scrollbar">
                    {applications.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => {
                          setSelectedAppId(app.id);
                          setIsAppDropdownOpen(false);
                        }}
                        className={`flex w-full flex-col items-start rounded px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selectedAppId === app.id
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-foreground hover:bg-secondary2"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-medium truncate max-w-[170px]">
                            {app.name}
                          </span>
                          <span
                            className={`text-[10px] font-mono ${
                              selectedAppId === app.id
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            }`}
                          >
                            {app.endpoints_count} ep
                          </span>
                        </div>
                        <span
                          className={`text-[10px] truncate max-w-[200px] ${
                            selectedAppId === app.id
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}
                        >
                          {app.user_email}
                        </span>
                      </button>
                    ))}
                    {applications.length === 0 && (
                      <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                        No applications found
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all duration-150 hover:scale-105 active:scale-[0.98] ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-primary-foreground" : "text-primary"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Operator Profile, Theme Toggle & Sign Out */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {user && (
            <div className="hidden sm:flex flex-col text-right">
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

      {/* Sub-navigation for screens smaller than xl */}
      <div className="flex xl:hidden overflow-x-auto border-t border-border px-4 py-2 gap-1 custom-scrollbar">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 hover:scale-105 active:scale-[0.98] ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? "text-primary-foreground" : "text-primary"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
