"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Shield, Sparkles, Terminal, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import { DeliveryVisualizer } from "./DeliveryVisualizer";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const curlCmd = `curl -X POST https://api.truehook.com/v1/events \\
  -H "Authorization: Bearer th_live_sec_..." \\
  -d '{"event":"invoice.paid","payload":{"id":"inv_102","amount":4900}}'`;

  const copyCurl = () => {
    navigator.clipboard?.writeText(curlCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
          {/* Eyebrow Announcement Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-mono font-medium text-primary shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span>Developer-First Webhook Delivery Engine</span>
            <span className="text-primary/40">•</span>
            <span className="text-foreground">Built in Go + NATS JetStream</span>
          </div>

          {/* Main Headline */}
          <Heading
            as="h1"
            size="5xl"
            weight="bold"
            className="text-foreground text-balance tracking-tight sm:leading-tight"
          >
            Outbound Webhooks for Your Customers.{" "}
            <span className="text-primary block sm:inline">Zero Complications.</span>
          </Heading>

          {/* Subparagraph */}
          <SubPara
            size="lg"
            variant="default"
            className="text-muted-foreground max-w-2xl text-balance text-base sm:text-lg leading-relaxed"
          >
            Stop wrestling with flaky celery workers, SSRF vulnerabilities, and
            thundering herd retries. TrueHook delivers outbound events to your
            customers with guaranteed durability, cryptographic HMAC verification,
            and complete attempt telemetry.
          </SubPara>

          {/* CTAs Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full sm:w-auto">
            {/* Primary Button with Hover Color Inversion and Scale 1.05 */}
            <Link
              href="http://localhost:3001/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-primary bg-primary text-primary-foreground font-semibold px-6 py-3 text-sm transition-all duration-200 hover:scale-105 active:scale-[0.98] hover:bg-primary-foreground hover:text-primary shadow-sm cursor-pointer"
            >
              <span>Start Sending Webhooks Free</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {/* Secondary Button with Hover Color Inversion and Scale 1.05 */}
            <a
              href="#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-canvas text-foreground font-medium px-6 py-3 text-sm transition-all duration-200 hover:scale-105 active:scale-[0.98] hover:bg-foreground hover:text-background hover:border-foreground shadow-xs cursor-pointer"
            >
              <Terminal className="h-4 w-4 text-primary" />
              <span>See How It Works</span>
            </a>
          </div>

          {/* Quick cURL Bar */}
          <div className="w-full max-w-xl mt-4 pt-2">
            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary2/40 px-3.5 py-2 text-xs font-mono text-muted-foreground backdrop-blur-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="text-primary font-bold">$</span>
                <span className="truncate text-foreground">
                  curl -X POST https://api.truehook.com/v1/events -d ...
                </span>
              </div>
              <button
                type="button"
                onClick={copyCurl}
                className="ml-3 shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-mono text-muted-foreground hover:text-primary hover:bg-background transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-primary" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Trust Value Badges */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs font-mono text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="text-primary font-bold">✓</span> At-Least-Once Delivery
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-primary font-bold">✓</span> Zero-Trust SSRF Shield
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-primary font-bold">✓</span> Automatic Jitter Retries
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-primary font-bold">✓</span> 1-Click Event Replay
            </span>
          </div>
        </div>

        {/* Live Visualizer Showcase */}
        <div className="mt-12 lg:mt-16 max-w-5xl mx-auto">
          <DeliveryVisualizer />
        </div>
      </div>
    </section>
  );
}
