"use client";

import { BookOpen, Home } from "lucide-react";
import type * as React from "react";
import { cn } from "../../lib/utils";

export interface NotFoundAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  icon?: React.ReactNode;
}

export interface NotFoundProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  statusCode?: string;
  badgeText?: string;
  title?: React.ReactNode;
  description?: string;
  primaryAction?: NotFoundAction;
  secondaryAction?: NotFoundAction | null;
}

function ActionButton({
  action,
  defaultIcon,
  className,
}: {
  action: NotFoundAction;
  defaultIcon: React.ReactNode;
  className: string;
}) {
  const icon = action.icon ?? defaultIcon;
  const content = (
    <>
      {icon}
      <span>{action.label}</span>
    </>
  );

  if (action.href) {
    return (
      <a href={action.href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

const DOT_IDS = Array.from({ length: 25 }, (_, n) => `dot-${n}`);

function DotGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none grid grid-cols-5 gap-3 opacity-35",
        className,
      )}
    >
      {DOT_IDS.map((id) => (
        <span key={id} className="h-1 w-1 rounded-full bg-primary" />
      ))}
    </div>
  );
}

export function NotFound({
  statusCode = "404",
  badgeText,
  title = "Looks like this endpoint went missing.",
  description = "We couldn't find the page you're looking for. It may have been moved, deleted, or never existed.",
  primaryAction = {
    label: "Back to home",
    href: "/",
  },
  secondaryAction,
  className,
  ...props
}: NotFoundProps) {
  const resolvedBadge = badgeText ?? `ERROR ${statusCode}`;
  const resolvedSecondaryAction: NotFoundAction | null =
    secondaryAction === null
      ? null
      : (secondaryAction ?? {
        label: "Documentation",
        href: "/docs",
      });

  return (
    <div
      className={cn(
        "relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground transition-colors duration-300",
        className,
      )}
      {...props}
    >
      {/* Subtle Corner Arc Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 h-72 w-72 rounded-full border border-primary/40 bg-primary/5 blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 h-80 w-80 rounded-full border border-primary/40 bg-primary/5 blur-[1px]"
      />

      {/* Subtle Dot Grids */}
      <DotGrid className="absolute top-12 right-10 hidden md:grid" />
      <DotGrid className="absolute bottom-24 left-10 hidden md:grid" />

      {/* Subtle Bottom Perspective Grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-20"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 30 H1200 M0 60 H1200 M0 95 H1200 M120 0 L0 120 M280 0 L180 120 M440 0 L380 120 M600 0 L600 120 M760 0 L820 120 M920 0 L1020 120 M1080 0 L1200 120"
          stroke="var(--primary)"
          strokeWidth="1"
        />
      </svg>

      {/* Main Centered Content */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        {/* Top Pill Badge */}
        <div className="mb-4 inline-flex items-center rounded-full border border-primary/50 bg-primary/5 px-5 py-1.5">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-foreground">
            {resolvedBadge}
          </span>
        </div>

        {/* Oversized 404 */}
        <h1
          className="select-none font-sans font-black leading-none tracking-tight text-primary"
          style={{ fontSize: "clamp(5.5rem, 13vw, 9.5rem)" }}
        >
          {statusCode}
        </h1>

        {/* Endpoint Disconnected Flow Diagram */}
        <div className="mt-6 flex w-full max-w-2xl flex-col items-center justify-center gap-4 sm:flex-row sm:gap-0">
          {/* TrueHook Card */}
          <div className="flex w-56 items-center gap-3.5 rounded-xl border border-border bg-card/80 px-4 py-3 text-left backdrop-blur-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
              <svg
                className="h-8 w-8"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M20 9 L10 27 L30 27 Z"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle
                  cx="20"
                  cy="9"
                  r="4"
                  fill="var(--background)"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="10"
                  cy="27"
                  r="4"
                  fill="var(--background)"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="30"
                  cy="27"
                  r="4"
                  fill="var(--background)"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight text-foreground">
                TrueHook
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                Webhook Platform
              </div>
            </div>
          </div>

          {/* Disconnected Dashed Line + X Node */}
          <div className="flex items-center">
            <div className="hidden h-px w-10 border-t-2 border-dashed border-foreground/35 sm:block md:w-14" />
            <div className="relative flex flex-col items-center">
              {/* Small Spark Ticks Above */}
              <svg
                className="mb-1 h-3.5 w-8"
                viewBox="0 0 32 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16 12 V2 M7 13 L3 5 M25 13 L29 5"
                  stroke="var(--primary)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-primary bg-background text-primary">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4 L12 12 M12 4 L4 12"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
            <div className="hidden h-px w-10 border-t-2 border-dashed border-foreground/35 sm:block md:w-14" />
          </div>

          {/* Endpoint Card */}
          <div className="flex w-56 items-center gap-3.5 rounded-xl border border-border bg-card/80 px-4 py-3 text-left backdrop-blur-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
              <svg
                className="h-8 w-8"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="6"
                  width="28"
                  height="10"
                  rx="2.5"
                  stroke="var(--primary)"
                  strokeWidth="2.2"
                />
                <circle cx="9.5" cy="11" r="1.5" fill="var(--primary)" />
                <circle cx="14.5" cy="11" r="1.5" fill="var(--primary)" />
                <rect
                  x="4"
                  y="20"
                  width="28"
                  height="10"
                  rx="2.5"
                  stroke="var(--primary)"
                  strokeWidth="2.2"
                />
                <circle cx="9.5" cy="25" r="1.5" fill="var(--primary)" />
                <circle cx="14.5" cy="25" r="1.5" fill="var(--primary)" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight text-foreground">
                Endpoint
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                Your Receiving URL
              </div>
            </div>
          </div>
        </div>

        {/* Headline + Accent Bar */}
        <h2 className="mt-8 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>
        <div
          aria-hidden="true"
          className="mt-4 h-1 w-14 rounded-full bg-primary"
        />

        {/* Subtitle */}
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {primaryAction && (
            <ActionButton
              action={primaryAction}
              defaultIcon={<Home className="h-4 w-4" />}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-primary bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-all duration-150 hover:scale-105 hover:bg-transparent hover:text-primary active:scale-[0.98]"
            />
          )}

          {resolvedSecondaryAction && (
            <ActionButton
              action={resolvedSecondaryAction}
              defaultIcon={<BookOpen className="h-4 w-4" />}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-border bg-transparent px-6 text-sm font-medium text-foreground transition-all duration-150 hover:scale-105 hover:border-foreground hover:bg-foreground hover:text-background active:scale-[0.98]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
