"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Code2,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

interface DemoLog {
  id: string;
  event: string;
  timestamp: string;
  endpoint: string;
  status: "success" | "retry";
  statusCode: number;
  durationMs: number;
  attempt: number;
  signature: string;
}

const SAMPLE_EVENTS = [
  { name: "invoice.paid", defaultEndpoint: "https://acme-accounting.io/webhooks" },
  { name: "order.fulfilled", defaultEndpoint: "https://fulfillment-hub.net/api/v1/shipments" },
  { name: "user.subscription_updated", defaultEndpoint: "https://crm-sync.internal/hooks" },
];

export function InteractiveDemoSection() {
  const [selectedEvent, setSelectedEvent] = useState(SAMPLE_EVENTS[0]);
  const [logs, setLogs] = useState<DemoLog[]>([
    {
      id: "del_init_001",
      event: "invoice.paid",
      timestamp: "12:00:04",
      endpoint: "https://acme-accounting.io/webhooks",
      status: "success",
      statusCode: 200,
      durationMs: 38,
      attempt: 1,
      signature: "v1,t=1732435204,s=a8b3c9...",
    },
  ]);
  const [isSending, setIsSending] = useState(false);

  const simulateDispatch = (eventType = selectedEvent.name, endpoint = selectedEvent.defaultEndpoint) => {
    setIsSending(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(" ")[0];
      const isRandomSuccess = Math.random() > 0.2;
      const newLog: DemoLog = {
        id: `del_${Math.random().toString(36).substring(2, 9)}`,
        event: eventType,
        timestamp: timeStr,
        endpoint,
        status: isRandomSuccess ? "success" : "retry",
        statusCode: isRandomSuccess ? 200 : 504,
        durationMs: isRandomSuccess ? Math.floor(Math.random() * 45) + 20 : 2500,
        attempt: isRandomSuccess ? 1 : 2,
        signature: `v1,t=${Math.floor(Date.now() / 1000)},s=${Math.random().toString(16).substring(2, 12)}...`,
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      setIsSending(false);
    }, 400);
  };

  const handleReplay = (log: DemoLog) => {
    simulateDispatch(log.event, log.endpoint);
  };

  return (
    <section className="py-16 md:py-24 border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            INTERACTIVE SANDBOX
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            Test the Delivery Engine Live
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            Trigger simulated outbound webhook events and watch how TrueHook handles
            SSRF verification, HMAC signature computation, and attempt diagnostics.
          </SubPara>
        </div>

        {/* Sandbox Console Container */}
        <div className="mt-12 rounded-2xl border border-border bg-canvas overflow-hidden shadow-sm">
          {/* Top Control Bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-border bg-secondary2/50 px-4 py-3 gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold uppercase text-foreground">
                Simulate Outbound Event:
              </span>
              <div className="flex items-center gap-1.5">
                {SAMPLE_EVENTS.map((evt) => (
                  <button
                    key={evt.name}
                    type="button"
                    onClick={() => setSelectedEvent(evt)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                      selectedEvent.name === evt.name
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "bg-background border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {evt.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Trigger Button with Hover Color Inversion and Scale 1.05 */}
            <button
              type="button"
              disabled={isSending}
              onClick={() => simulateDispatch()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-[0.98] hover:bg-primary-foreground hover:text-primary shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Simulate Webhook</span>
                </>
              )}
            </button>
          </div>

          {/* Logs Feed */}
          <div className="p-4 sm:p-6 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>Delivery Execution Pipeline</span>
              <span>Showing last {logs.length} attempts</span>
            </div>

            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-border bg-background/80 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {log.status === "success" ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass/10 text-brass">
                        <Clock className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground truncate">
                          {log.event}
                        </span>
                        <span className="text-muted-foreground text-[10px]">
                          {log.id}
                        </span>
                      </div>
                      <div className="text-muted-foreground truncate text-[11px]">
                        {log.endpoint}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <span className="text-[11px] text-muted-foreground">
                      {log.durationMs}ms
                    </span>
                    {log.status === "success" ? (
                      <Badge
                        variant="outline"
                        className="border-primary/40 bg-primary/10 text-primary text-[10px]"
                      >
                        {log.statusCode} OK
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-brass/40 bg-brass/10 text-brass text-[10px]"
                      >
                        {log.statusCode} Backoff Jitter
                      </Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReplay(log)}
                      title="Replay Event"
                      className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="border-t border-border bg-secondary2/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                SSRF Verification: PASS
              </span>
              <span>•</span>
              <span className="text-foreground">HMAC-SHA256: SIGNED</span>
            </div>
            <span className="text-primary">100% Delivery Durability Guaranteed</span>
          </div>
        </div>
      </div>
    </section>
  );
}
