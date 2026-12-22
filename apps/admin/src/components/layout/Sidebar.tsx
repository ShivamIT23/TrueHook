import {
  Activity,
  ChevronLeft,
  Layers,
  LayoutDashboard,
  Radio,
  Send,
  Tag,
  Webhook,
  X,
} from "lucide-react";
import type { ElementType } from "react";
import { Link, useLocation } from "react-router-dom";
import { TrueHookLogo } from "@/components/common/TrueHookLogo";
import { CustomTabButton } from "@/components/ui/custom-tab-buttons";
import { XButton } from "@/components/ui/x-button";

export interface NavLinkItem {
  title: string;
  path: string;
  icon: ElementType;
}

export interface SidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  isDesktopCollapsed: boolean;
  setIsDesktopCollapsed: (collapsed: boolean) => void;
  navLinks?: NavLinkItem[];
}

export const defaultAdminNavLinks: NavLinkItem[] = [
  {
    title: "Fleet & Health",
    path: "/overview",
    icon: Activity,
  },
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Applications",
    path: "/applications",
    icon: Layers,
  },
  {
    title: "Endpoints",
    path: "/endpoints",
    icon: Webhook,
  },
  {
    title: "Events",
    path: "/events",
    icon: Send,
  },
  {
    title: "Deliveries",
    path: "/deliveries",
    icon: Radio,
  },
  {
    title: "Event Types",
    path: "/event-types",
    icon: Tag,
  },
];

export function Sidebar({
  isMobileOpen,
  setIsMobileOpen,
  isDesktopCollapsed,
  setIsDesktopCollapsed,
  navLinks = defaultAdminNavLinks,
}: SidebarProps) {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <button
          type="button"
          tabIndex={0}
          aria-label="Close sidebar backdrop"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden border-0 p-0 m-0"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Aside - Always Dark Mode */}
      <aside
        className={`dark fixed top-0 bottom-0 left-0 z-50 flex h-full max-h-screen md:h-screen shrink-0 flex-col overflow-hidden border-r border-[#F3EEE3]/15 bg-[#010412] text-[#F3EEE3] transition-all duration-300 ease-in-out md:static ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${isDesktopCollapsed ? "md:w-16 w-60" : "w-60"}`}
      >
        {/* Sidebar Header / Logo - Fixed Top */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[#F3EEE3]/15 bg-[#010412] ${
            isDesktopCollapsed
              ? "md:justify-center md:px-2 justify-between px-4"
              : "justify-between px-4"
          }`}
        >
          {/* Expanded Desktop View / Mobile Drawer Header */}
          <div
            className={`items-center justify-between w-full ${
              isDesktopCollapsed ? "hidden md:hidden" : "flex"
            }`}
          >
            <Link
              to="/overview"
              className="flex items-center gap-2.5 overflow-hidden group cursor-pointer"
            >
              <TrueHookLogo theme="dark" badge="ADMIN" />
            </Link>

            {/* Desktop Collapse Button */}
            <button
              type="button"
              onClick={() => setIsDesktopCollapsed(true)}
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-none border border-[#F3EEE3]/20 bg-[#010412] text-[#F3EEE3] hover:bg-[#F3EEE3] hover:text-[#010412] hover:border-[#F3EEE3] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Mobile Close Button */}
            <div className="md:hidden">
              <XButton
                width={28}
                height={28}
                onClick={() => setIsMobileOpen(false)}
                aria-label="Close sidebar"
                mainColor="#F3EEE3"
                secondaryColor="#010412"
              >
                <X size={16} />
              </XButton>
            </div>
          </div>

          {/* Collapsed Desktop View */}
          {isDesktopCollapsed && (
            <>
              <button
                type="button"
                onClick={() => setIsDesktopCollapsed(false)}
                className="group hidden md:flex h-9 w-9 items-center justify-center rounded-none border border-[#F3EEE3]/20 bg-[#010412] hover:bg-[#181818] hover:border-primary transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                title="Click to expand sidebar"
                aria-label="Expand sidebar"
              >
                <img
                  src="/small-logo-white.png"
                  alt="TrueHook Logo - Expand sidebar"
                  width={24}
                  height={24}
                  className="h-6 w-auto object-contain transition-transform duration-200 group-hover:scale-110"
                />
              </button>

              {/* Mobile Drawer fallback when desktop is collapsed but mobile is open */}
              <div className="flex md:hidden items-center justify-between w-full">
                <Link to="/overview" className="flex items-center gap-2.5">
                  <TrueHookLogo theme="dark" badge="ADMIN" />
                </Link>
                <XButton
                  width={28}
                  height={28}
                  onClick={() => setIsMobileOpen(false)}
                  aria-label="Close sidebar"
                  mainColor="#F3EEE3"
                  secondaryColor="#010412"
                >
                  <X size={16} />
                </XButton>
              </div>
            </>
          )}
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden sidebar-scrollbar">
          <nav
            className={`py-4 space-y-1 ${
              isDesktopCollapsed ? "md:px-2 px-2" : "px-3"
            }`}
          >
            {navLinks.map((item) => {
              const isActive =
                pathname === item.path ||
                (item.path !== "/overview" &&
                  pathname?.startsWith(`${item.path}/`));

              return (
                <CustomTabButton
                  key={item.path}
                  as={Link}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  isActive={isActive}
                  isCollapsed={isDesktopCollapsed}
                  icon={item.icon}
                  label={item.title}
                />
              );
            })}
          </nav>
        </div>

        {/* Bottom Version Tag */}
        {!isDesktopCollapsed && (
          <div className="p-4 border-t border-[#F3EEE3]/15 shrink-0 bg-[#010412]">
            <div className="rounded-none p-3 bg-[#181818] text-center border border-[#F3EEE3]/15">
              <span className="text-[11px] font-mono text-[#F3EEE3]/60">
                TrueHook Admin v1.0.0
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
