import {
  Bell,
  Check,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  Layers,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useApplication } from "@/app/providers/ApplicationContext";
import { useAuth } from "@/app/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Button2 } from "@/components/ui/button2";
import { SubPara } from "@/components/ui/sub-para";
import { ThemeToggle } from "@truehook/ui/components/ui/theme-toggle";
import type { Application } from "@/types";
import { TrueHookLogo } from "@/components/common/TrueHookLogo";

interface DashboardHeaderProps {
  onToggleMobileSidebar?: () => void;
  showLogo?: boolean;
  showAppSwitcher?: boolean;
}

export function DashboardHeader({
  onToggleMobileSidebar,
  showLogo = true,
  showAppSwitcher = true,
}: DashboardHeaderProps) {
  const { user, signOut } = useAuth();
  const { selectedApp, applications, setSelectedApp } = useApplication();
  const [menuOpen, setMenuOpen] = useState(false);
  const [appSelectOpen, setAppSelectOpen] = useState(false);
  const appSelectRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close app select dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        appSelectRef.current &&
        !appSelectRef.current.contains(e.target as Node)
      ) {
        setAppSelectOpen(false);
      }
    }
    if (appSelectOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [appSelectOpen]);

  const handleSelectApp = (app: Application) => {
    setSelectedApp(app);
    setAppSelectOpen(false);
  };

  const handleSignOut = () => {
    signOut();
    navigate("/signin");
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "User";
  const displayEmail = user?.email || "";
  const firstLetter = (user?.name || user?.email || "U")[0].toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full shrink-0 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-13.75 w-full items-center justify-between px-4 sm:px-6 lg:px-8 py-2">
        {/* Top-Left: Mobile Menu Toggle, TrueHook Logo & Active Application */}
        {showLogo && <TrueHookLogo />}
        <div className={`flex items-center gap-2 sm:gap-3 ${showLogo ? "pl-2 sm:pl-3 border-l border-border" : ""}`}>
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

          {/* Active Application Dropdown & Open Application Panel Link */}
          {showAppSwitcher && (
            <div className="flex items-center gap-2.5 pl-3 border-l border-border">
              {selectedApp && (
                <div className="relative" ref={appSelectRef}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAppSelectOpen(!appSelectOpen)}
                    className="h-8 gap-2 px-3 text-xs font-medium hover:scale-100"
                  >
                    <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="max-w-30 sm:max-w-40 truncate font-semibold">
                      {selectedApp.name}
                    </span>
                    <ChevronDown
                      className={`h-3 w-3 text-muted-foreground transition-transform duration-200 ${appSelectOpen ? "rotate-180" : ""
                        }`}
                    />
                  </Button>

                  {appSelectOpen && (
                    <div className="absolute left-0 mt-1.5 w-52 border border-border bg-card p-1.5 shadow-lg z-50 animate-in fade-in-0 zoom-in-95 duration-100 rounded-sm">
                      <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground capitalize tracking-wider border-b border-border mb-1">
                        Switch Application
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-0.5 scrollbar-thin overflow-x-hidden px-2">
                        {applications.length === 0 ? (
                          <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                            No applications found
                          </div>
                        ) : (
                          applications.map((app) => (
                            <Button
                              key={app.id}
                              type="button"
                              variant={app.id === selectedApp?.id ? "default" : "ghost"}
                              onClick={() => handleSelectApp(app)}
                              className="w-full justify-between h-8 px-2 text-xs font-normal hover:scale-100"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <Layers className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{app.name}</span>
                              </div>
                              {app.id === selectedApp?.id && (
                                <Check className="h-3.5 w-3.5 shrink-0" />
                              )}
                            </Button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Direct Open Application Panel link on header bar */}
              <Link
                to="/?switch=true"
                className="text-[11px] font-medium text-foreground hover:text-primary hover:underline whitespace-nowrap"
              >
                Open application panel
              </Link>
            </div>
          )}
        </div>

        {/* Top-Right: ThemeToggle, Notification, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">

          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-sound="click"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/button:-rotate-12" />
          </Button>

          <ThemeToggle />

          {/* User Menu Trigger */}
          <div className="relative pl-3 border-l border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMenuOpen(!menuOpen)}
              className="h-10 flex items-center gap-1 py-1 px-1.5 text-left"
            >
              <div className="flex h-7.5 w-7.5 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background shadow-xs select-none">
                {firstLetter}
              </div>
              <ChevronDown size={12} className="text-muted-foreground" />
            </Button>

            {/* User Dropdown */}
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <section className="absolute right-0 mt-2 w-64 rounded-none border border-border bg-card p-2 shadow-xl z-50">
                  <div className="p-3 border-b border-border">
                    <SubPara size="sm" weight="medium" variant="foreground" className="truncate font-semibold">
                      {displayName}
                    </SubPara>
                    <SubPara size="xs" className="truncate font-mono">
                      {displayEmail}
                    </SubPara>
                  </div>

                  {/* Links */}
                  <div className="py-1.5 mt-1 flex flex-col text-sm">
                    <Link
                      to="/?switch=true"
                      onClick={() => setMenuOpen(false)}
                      className="flex gap-2 py-1.5 px-3 items-center text-foreground hover:bg-foreground hover:text-canvas rounded-none transition-all duration-150"
                    >
                      <Layers size={14} className="text-primary" />
                      <span>Application Panel</span>
                    </Link>
                    <Link
                      to="/my-account"
                      onClick={() => setMenuOpen(false)}
                      className="flex gap-2 py-1.5 px-3 items-center text-foreground hover:bg-foreground hover:text-canvas rounded-none transition-all duration-150"
                    >
                      <User size={14} />
                      <span>My Account</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex gap-2 py-1.5 px-3 items-center text-foreground hover:bg-foreground hover:text-canvas rounded-none transition-all duration-150"
                    >
                      <Settings2 size={14} />
                      <span>Settings</span>
                    </Link>
                    <Link
                      to="/help"
                      onClick={() => setMenuOpen(false)}
                      className="flex gap-2 py-1.5 px-3 items-center text-foreground hover:bg-foreground hover:text-canvas rounded-none transition-all duration-150"
                    >
                      <HelpCircle size={14} />
                      <span>Help & Support</span>
                    </Link>
                  </div>

                  <div className="py-1 border-t border-border">
                    <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>Customer Workspace</span>
                    </div>
                  </div>

                  {/* Sign Out */}
                  <div className="border-t border-border pt-1">
                    <Button2
                      type="button"
                      variant="ghost"
                      onClick={handleSignOut}
                      className="w-full justify-start h-8 px-3 text-xs text-destructive hover:bg-destructive hover:text-destructive-foreground dark:hover:bg-primary dark:hover:text-foreground cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5 mr-2" />
                      <span>Sign out</span>
                    </Button2>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
