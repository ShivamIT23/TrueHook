"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

export interface CustomTabButtonProps
  extends React.ButtonHTMLAttributes<HTMLElement> {
  /** Polymorphic component to render as (e.g. React Router `Link`, Next.js `Link`, or 'a' / 'button') */
  as?: React.ElementType;
  /** Whether the tab or nav item is currently active */
  isActive?: boolean;
  /** Whether the container/sidebar is in collapsed icon-only mode */
  isCollapsed?: boolean;
  /** Leading icon component or element */
  icon?:
    | React.ComponentType<{ size?: number; className?: string }>
    | React.ReactNode;
  /** Label text or element */
  label?: React.ReactNode;
  /** Optional badge content (e.g. count or status pill) */
  badge?: React.ReactNode;
  /** Whether to show the chevron arrow on the right when active (defaults to true) */
  showChevron?: boolean;
  /** Target path when rendering with Link or anchor */
  to?: string;
  href?: string;
  /** Additional CSS class names */
  className?: string;
  /** Title or tooltip string */
  title?: string;
  children?: React.ReactNode;
}

export const CustomTabButton = React.forwardRef<
  HTMLElement,
  CustomTabButtonProps
>(function CustomTabButton(
  {
    as,
    isActive = false,
    isCollapsed = false,
    icon,
    label,
    badge,
    showChevron = true,
    className,
    title,
    children,
    ...props
  },
  ref
) {
  const Component = as || "button";
  const content = label ?? children;
  const computedTitle =
    title ?? (typeof content === "string" ? content : undefined);

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
      return icon;
    }
    const IconComponent = icon as React.ComponentType<{
      size?: number;
      className?: string;
    }>;
    return <IconComponent size={isCollapsed ? 20 : 18} className="shrink-0" />;
  };

  return (
    <Component
      ref={ref as any}
      data-slot="custom-tab-button"
      data-active={isActive ? "true" : undefined}
      data-collapsed={isCollapsed ? "true" : undefined}
      title={computedTitle}
      className={cn(
        "group flex items-center rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer select-none outline-none",
        "hover:scale-[1.02] active:scale-[0.98]",
        isCollapsed
          ? "md:justify-center md:h-10 md:w-10 md:mx-auto md:p-0 justify-between px-2 py-1.5"
          : "justify-between px-3 py-2",
        isActive
          ? "bg-primary text-primary-foreground font-semibold shadow-xs"
          : "text-foreground/70 hover:bg-foreground/10 hover:text-foreground dark:text-[#F3EEE3]/70 dark:hover:bg-[#F3EEE3]/10 dark:hover:text-[#F3EEE3]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex items-center",
          isCollapsed ? "md:justify-center md:gap-0 gap-3" : "gap-3"
        )}
      >
        {renderIcon()}
        {content && (
          <span
            className={cn(
              isCollapsed ? "md:hidden truncate" : "truncate"
            )}
          >
            {content}
          </span>
        )}
      </div>

      {badge && !isCollapsed && (
        <span className="shrink-0 ml-auto">{badge}</span>
      )}

      {isActive && showChevron && (
        <ChevronRight
          size={14}
          className={cn(
            isCollapsed ? "md:hidden shrink-0" : "shrink-0",
            badge ? "ml-1.5" : "ml-auto"
          )}
        />
      )}
    </Component>
  );
});

export interface CustomTabButtonsProps
  extends React.HTMLAttributes<HTMLDivElement> {
  isCollapsed?: boolean;
}

export function CustomTabButtons({
  isCollapsed = false,
  className,
  children,
  ...props
}: CustomTabButtonsProps) {
  return (
    <div
      data-slot="custom-tab-buttons"
      className={cn(
        "flex flex-col space-y-1",
        isCollapsed ? "md:px-2 px-2" : "px-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default CustomTabButton;
