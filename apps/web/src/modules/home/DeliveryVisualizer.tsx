"use client";

import { useState } from "react";
import {
  Activity,
  CheckCircle,
  Clock,
  Code2,
  Copy,
  Check,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MockDelivery {
  id: string;
  endpoint: string;
  event: string;
  status: "success" | "retry" | "blocked";
  statusCode: number;
  latencyMs: number;
  attempts: number;
  timestamp: string;
  signature: string;
}

const MOCK_DELIVERIES: MockDelivery[] = [
  {
    id: "del_9a2f1b0c",
    endpoint: "https://api.customer-acme.com/webhooks",
    event: "invoice.payment_succeeded",
    status: "success",
    statusCode: 200,
    latencyMs: 46,
    attempts: 1,
    timestamp: "Just now",
    signature: "v1,t=1732435200,s=9e4a02c5f1...",
  },
  {
    id: "del_7c3e8e11",
    endpoint: "https://shop.dundermifflin.io/hooks/orders",
    event: "order.fulfilled",
    status: "retry",
    statusCode: 504,
    latencyMs: 2500,
    attempts: 2,
    timestamp: "Retrying in 24s (Jitter)",
    signature: "v1,t=1732435180,s=b71d994e62...",
  },
  {
    id: "del_3e1a74d2",
    endpoint: "http://169.254.169.254/latest/meta-data",
    event: "customer.subscription_updated",
    status: "blocked",
    statusCode: 403,
    latencyMs: 1,
    attempts: 0,
    timestamp: "Blocked by SSRF Shield",
    signature: "Blocked before dispatch",
  },
];

export function DeliveryVisualizer() {
  const [selectedDelivery, setSelectedDelivery] = useState<MockDelivery>(
    MOCK_DELIVERIES[0]
  );
  const [copied, setCopied] = useState(false);

  const copyPayload = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-card/60 backdrop-blur-md shadow-sm overflow-hidden">
      {/* Top Bar / Inspector Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-border bg-secondary2/40 px-4 py-3 gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-primary" />
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-foreground">
            Live Delivery Telemetry
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            SSRF Guard Active
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-brass" />
            NATS JetStream Backed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Stream of Deliveries */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-border p-3 space-y-2">
          <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            Recent Outbound Events
          </div>
          {MOCK_DELIVERIES.map((item) => {
            const isSelected = selectedDelivery.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedDelivery(item)}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-secondary2 border-primary/50 shadow-xs"
                    : "bg-background/80 border-border hover:bg-secondary2/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-mono font-semibold text-foreground truncate">
                    {item.event}
                  </span>
                  {item.status === "success" && (
                    <Badge
                      variant="outline"
                      className="border-primary/40 bg-primary/10 text-primary text-[10px] font-mono px-1.5 py-0"
                    >
                      {item.statusCode} OK
                    </Badge>
                  )}
                  {item.status === "retry" && (
                    <Badge
                      variant="outline"
                      className="border-brass/40 bg-brass/10 text-brass text-[10px] font-mono px-1.5 py-0"
                    >
                      {item.statusCode} Backoff
                    </Badge>
                  )}
                  {item.status === "blocked" && (
                    <Badge
                      variant="outline"
                      className="border-destructive/40 bg-destructive/10 text-destructive text-[10px] font-mono px-1.5 py-0"
                    >
                      SSRF Blocked
                    </Badge>
                  )}
                </div>
                <div className="text-[11px] font-mono text-muted-foreground truncate">
                  {item.endpoint}
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.latencyMs}ms
                  </span>
                  <span>{item.timestamp}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Inspection Inspector Panel */}
        <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col justify-between bg-card/40">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="text-xs font-mono text-muted-foreground uppercase">
                  Delivery Identifier
                </div>
                <div className="text-sm font-mono font-bold text-foreground">
                  {selectedDelivery.id}
                </div>
              </div>
              <button
                type="button"
                onClick={copyPayload}
                className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="rounded-lg border border-border bg-background/80 p-2.5">
                <div className="text-[10px] text-muted-foreground uppercase">
                  Attempts
                </div>
                <div className="text-sm font-semibold text-foreground mt-0.5">
                  {selectedDelivery.attempts} / 5
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background/80 p-2.5">
                <div className="text-[10px] text-muted-foreground uppercase">
                  Roundtrip
                </div>
                <div className="text-sm font-semibold text-foreground mt-0.5">
                  {selectedDelivery.latencyMs} ms
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background/80 p-2.5">
                <div className="text-[10px] text-muted-foreground uppercase">
                  Destination
                </div>
                <div className="text-sm font-semibold text-foreground mt-0.5 truncate">
                  {selectedDelivery.status === "blocked" ? "Restricted IP" : "Verified TLS"}
                </div>
              </div>
            </div>

            {/* Cryptographic Security Details */}
            <div className="rounded-xl border border-border bg-secondary2/30 p-3 space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5 text-foreground font-medium">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  TrueHook-Signature Header
                </span>
                <span className="text-[10px] text-primary">HMAC-SHA256</span>
              </div>
              <div className="bg-background/90 rounded-md p-2 text-[11px] text-muted-foreground break-all border border-border">
                {selectedDelivery.signature}
              </div>
            </div>

            {/* Payload Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>Dispatched Payload Preview</span>
                <span>application/json</span>
              </div>
              <pre className="rounded-xl border border-border bg-background/90 p-3 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
{JSON.stringify(
  {
    event: selectedDelivery.event,
    id: selectedDelivery.id,
    timestamp: "2026-11-24T12:00:00.000Z",
    data: {
      account_id: "org_truehook_prod",
      status: selectedDelivery.status,
      idempotency_key: `key_${selectedDelivery.id}`,
    },
  },
  null,
  2
)}
              </pre>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span className="flex items-center gap-1">
              <Activity className="h-3.5 w-3.5 text-primary" />
              Automated Jitter Retries Enabled
            </span>
            <span className="text-foreground font-semibold">Zero Dropped Events</span>
          </div>
        </div>
      </div>
    </div>
  );
}
