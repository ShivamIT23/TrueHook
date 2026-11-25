"use client";

import { useState } from "react";
import { Check, Code2, Copy, Layers, Send, ShieldCheck, Terminal, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

type TabLang = "curl" | "go" | "typescript" | "python";

const CODE_EXAMPLES: Record<TabLang, { lang: string; title: string; code: string }> = {
  curl: {
    lang: "bash",
    title: "Publish Event via cURL",
    code: `curl -X POST https://api.truehook.com/v1/events \\
  -H "Authorization: Bearer th_live_9f81a7b..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "event": "customer.subscription_renewed",
    "payload": {
      "customer_id": "cus_9942",
      "plan": "scale",
      "amount": 29900,
      "currency": "usd"
    }
  }'`,
  },
  go: {
    lang: "go",
    title: "Publish Event in Go",
    code: `package main

import (
    "context"
    "github.com/truehook/truehook-go"
)

func main() {
    client := truehook.NewClient("th_live_9f81a7b...")

    event, err := client.Events.Publish(context.Background(), &truehook.PublishEventInput{
        Event: "customer.subscription_renewed",
        Payload: map[string]any{
            "customer_id": "cus_9942",
            "amount":      29900,
            "currency":    "usd",
        },
    })
    if err != nil {
        panic(err)
    }
}`,
  },
  typescript: {
    lang: "typescript",
    title: "Publish Event in TypeScript",
    code: `import { TrueHook } from "@truehook/sdk";

const client = new TrueHook("th_live_9f81a7b...");

await client.events.publish({
  event: "customer.subscription_renewed",
  payload: {
    customer_id: "cus_9942",
    amount: 29900,
    currency: "usd",
  },
});`,
  },
  python: {
    lang: "python",
    title: "Publish Event in Python",
    code: `from truehook import TrueHook

client = TrueHook("th_live_9f81a7b...")

client.events.publish(
    event="customer.subscription_renewed",
    payload={
        "customer_id": "cus_9942",
        "amount": 29900,
        "currency": "usd",
    }
)`,
  },
};

const STEPS = [
  {
    step: "01",
    title: "Register Customer Endpoints",
    description:
      "When your customer adds a webhook URL in your settings page, send it to TrueHook via API or let them use your branded customer portal. TrueHook validates DNS safety immediately.",
    icon: UserCheck,
  },
  {
    step: "02",
    title: "Publish Once to TrueHook",
    description:
      "Whenever something happens in your system (e.g. payment made, order shipped), make a single HTTP POST or SDK call. You get an immediate 202 Accepted and event ID.",
    icon: Send,
  },
  {
    step: "03",
    title: "TrueHook Automates Delivery",
    description:
      "NATS JetStream workers cryptographically sign the payload, inspect the destination for SSRF, apply exponential jitter retries if endpoints fail, and log full telemetry.",
    icon: Layers,
  },
];

export function HowItWorksSection() {
  const [activeTab, setActiveTab] = useState<TabLang>("curl");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(CODE_EXAMPLES[activeTab].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="how-it-works" className="py-16 md:py-24 border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            INTEGRATION WORKFLOW
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            3 Simple Steps. 5 Minutes to Production.
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            Replace complex queue architectures with one reliable API call. No Redis
            maintenance, no worker tuning, no headaches.
          </SubPara>
        </div>

        {/* 3 Step Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className="rounded-2xl border border-border bg-card/60 p-6 flex flex-col justify-between space-y-4 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-primary">
                      STEP {step.step}
                    </span>
                    <div className="rounded-lg border border-border bg-secondary2/50 p-2 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-4">
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <div className="pt-2 text-[11px] font-mono text-muted-foreground flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span>Fully Managed & Durable</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Code Example Box */}
        <div className="mt-12 rounded-2xl border border-border bg-canvas overflow-hidden shadow-xs">
          {/* Tabs bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-border bg-secondary2/50 px-4 py-2 gap-2">
            <div className="flex items-center gap-1">
              {(["curl", "typescript", "go", "python"] as TabLang[]).map((lang) => {
                const isActive = activeTab === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveTab(lang)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-background text-primary border border-border shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-mono text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-primary" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          {/* Code Viewer */}
          <div className="p-4 sm:p-6 bg-background/90 overflow-x-auto">
            <pre className="text-xs sm:text-sm font-mono text-foreground leading-relaxed">
              <code>{CODE_EXAMPLES[activeTab].code}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
