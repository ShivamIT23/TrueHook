import { useState } from "react";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import type { AdminUser } from "@/lib/types";

export interface ProtectedLayoutShellProps {
  children: React.ReactNode;
  user: AdminUser | null;
}

export function ProtectedLayoutShell({
  children,
  user,
}: ProtectedLayoutShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);

  return (
    <div className="flex h-screen max-h-screen overflow-hidden bg-background text-foreground">
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-foreground/60 backdrop-blur-xs md:hidden cursor-default border-0 p-0 m-0"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Collapsible / Drawer Sidebar */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isDesktopCollapsed={isDesktopCollapsed}
        setIsDesktopCollapsed={setIsDesktopCollapsed}
      />

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col min-w-0 h-screen max-h-screen overflow-hidden">
        <AdminHeader
          user={user}
          onToggleMobileSidebar={() => setIsMobileOpen(true)}
          showLogo={false}
        />
        <main className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
