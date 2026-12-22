import { ThemeToggle } from "@truehook/ui/components/ui/theme-toggle";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Code2,
  ExternalLink,
  Gauge,
  KeyRound,
  Layers,
  Menu,
  RefreshCw,
  Repeat,
  Send,
  ShieldCheck,
  Webhook,
  X,
} from "lucide-react";
import { useState, type ElementType, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

export interface NavItem {
  slug: string;
  title: string;
  icon: ElementType;
  category: "Guides" | "Reference";
}

export const DOCS_NAV_ITEMS: NavItem[] = [
  { slug: "/", title: "Overview & Quickstart", icon: BookOpen, category: "Guides" },
  { slug: "/guides/authentication", title: "API Key Authentication", icon: KeyRound, category: "Guides" },
  { slug: "/guides/applications", title: "Creating Applications", icon: Layers, category: "Guides" },
  { slug: "/guides/endpoints", title: "Registering Endpoints", icon: Webhook, category: "Guides" },
  { slug: "/guides/events", title: "Creating & Sending Events", icon: Send, category: "Guides" },
  { slug: "/guides/signatures", title: "Signature Verification", icon: ShieldCheck, category: "Guides" },
  { slug: "/guides/retries", title: "Retry Policies", icon: RefreshCw, category: "Guides" },
  { slug: "/guides/deliveries", title: "Delivery Attempts & Logs", icon: Activity, category: "Guides" },
  { slug: "/guides/idempotency", title: "Idempotency", icon: Repeat, category: "Guides" },
  { slug: "/guides/rate-limits", title: "Rate Limits", icon: Gauge, category: "Guides" },
  { slug: "/guides/error-codes", title: "Error Codes", icon: AlertTriangle, category: "Guides" },
  { slug: "/reference", title: "OpenAPI Reference (Scalar)", icon: Code2, category: "Reference" },
];

const DASHBOARD_URL =
  import.meta.env.VITE_DASHBOARD_URL || "https://dashboard.truehook.opnixlabs.com";

export function DocsShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const guideItems = DOCS_NAV_ITEMS.filter((i) => i.category === "Guides");
  const refItems = DOCS_NAV_ITEMS.filter((i) => i.category === "Reference");

  const renderNav = () => (
    <div className="space-y-6 py-4 px-3">
      <div>
        <div className="px-2.5 mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Developer Guides
        </div>
        <nav className="space-y-0.5">
          {guideItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.slug;
            return (
              <Link
                key={item.slug}
                to={item.slug}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium border transition-all duration-150 ${
                  active
                    ? "border-primary bg-primary text-primary-foreground font-semibold"
                    : "border-transparent text-foreground hover:border-border hover:bg-secondary2"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        <div className="px-2.5 mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Interactive Spec
        </div>
        <nav className="space-y-0.5">
          {refItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.slug;
            return (
              <Link
                key={item.slug}
                to={item.slug}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium border transition-all duration-150 ${
                  active
                    ? "border-primary bg-primary text-primary-foreground font-semibold"
                    : "border-transparent text-foreground hover:border-border hover:bg-secondary2"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex h-8 w-8 items-center justify-center border border-border bg-card text-foreground hover:bg-foreground hover:text-background transition-all duration-150 cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center bg-foreground text-background font-mono text-xs font-bold">
                TH
              </span>
              <span className="font-semibold tracking-tight text-sm">
                TrueHook <span className="font-mono text-primary">Docs</span>
              </span>
            </Link>
            <span className="hidden sm:inline-block border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              OpenAPI 3.1 + Scalar
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/reference"
              className="hidden sm:inline-flex h-8 items-center gap-1.5 border border-border bg-card px-3 font-mono text-xs font-medium text-foreground hover:bg-foreground hover:text-background transition-all duration-150 hover:scale-105 active:scale-[0.98]"
            >
              <Code2 className="h-3.5 w-3.5" />
              API Reference
            </Link>
            <a
              href={`${DASHBOARD_URL}/developer-api`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 border border-primary bg-primary px-3 font-mono text-xs font-semibold text-primary-foreground hover:bg-background hover:text-primary transition-all duration-150 hover:scale-105 active:scale-[0.98]"
            >
              Get API Key
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 shrink-0 border-r border-border bg-background">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            {renderNav()}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="w-72 bg-background border-r border-border h-full overflow-y-auto">
              <div className="flex h-14 items-center justify-between border-b border-border px-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                  Documentation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-7 w-7 items-center justify-center border border-border"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNav()}
            </div>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="flex-1 bg-foreground/50"
            />
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
