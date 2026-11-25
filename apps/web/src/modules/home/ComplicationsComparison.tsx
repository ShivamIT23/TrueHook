import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
  ShieldCheck,
  Timer,
  XCircle,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

const COMPARISON_POINTS = [
  {
    title: "Retrying Failing Customer Endpoints",
    problem:
      "Naive exponential loops fire simultaneously when a customer service comes back up, causing severe thundering herds and knocking their server offline again.",
    solution:
      "TrueHook implements automated exponential backoff with full randomized jitter and endpoint-level concurrency bounds to protect customer infrastructure.",
    icon: RefreshCw,
  },
  {
    title: "Queue Starvation & Slow Destinations",
    problem:
      "A customer endpoint that hangs for 30 seconds ties up internal queue workers (Celery, BullMQ, Sidekiq), blocking critical internal jobs and other customers.",
    solution:
      "Strict per-endpoint isolated delivery pipelines. One degraded or slow customer destination never stalls or degrades delivery to your other tenants.",
    icon: Timer,
  },
  {
    title: "SSRF & Cloud Metadata Exploits",
    problem:
      "Malicious or careless users enter webhook URLs pointing to 169.254.169.254, 127.0.0.1, or private subnets to extract cloud credentials and IAM tokens.",
    solution:
      "Multi-layer SSRF Shield: Real-time DNS resolution re-validation at the TCP connect phase blocks RFC 1918 private ranges, loopbacks, and cloud metadata targets.",
    icon: ShieldAlert,
  },
  {
    title: "Cryptographic Payload Tampering",
    problem:
      "Homegrown signature headers lack millisecond timestamps and constant-time checks, exposing customers to replay attacks and timing side-channels.",
    solution:
      "Every request carries standard timestamped HMAC-SHA256 signatures with constant-time verification tooling in every major programming language.",
    icon: Lock,
  },
  {
    title: "Support Tickets & Delivery Proof",
    problem:
      "Customers claim 'You never sent that webhook!'. Your engineers spend hours grepping raw server logs trying to prove an HTTP 502 was returned.",
    solution:
      "Granular telemetry for every attempt: exact HTTP status, roundtrip duration in ms, filtered headers, truncated bodies, and instant one-click replay.",
    icon: ServerCrash,
  },
];

export function ComplicationsComparison() {
  return (
    <section className="py-16 md:py-24 border-b border-border bg-canvas">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            THE IN-HOUSE TRAP
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            Sending Webhooks Seems Easy. Until You Do It In Production.
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            Every SaaS team starts with a simple background worker. Then come worker
            crashes, slow customer endpoints, security vulnerabilities, and
            endless support investigations.
          </SubPara>
        </div>

        {/* Comparison Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Column 1: Building It Yourself */}
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-destructive font-mono text-xs uppercase tracking-wider font-semibold">
                <XCircle className="h-4 w-4" />
                <span>Building In-House Queues</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mt-2">
                The Complication Nightmare
              </h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Hundreds of engineering hours lost maintaining bespoke retry
                scripts, debugging dropped events, and patching SSRF holes.
              </p>

              <div className="mt-6 space-y-5">
                {COMPARISON_POINTS.map((point) => (
                  <div key={point.title} className="flex items-start gap-3">
                    <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {point.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {point.problem}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-destructive/20 bg-background/80 p-3.5 text-xs font-mono text-destructive">
              Result: Fragile queues, customer complaints, and vulnerable networks.
            </div>
          </div>

          {/* Column 2: TrueHook Way */}
          <div className="rounded-2xl border border-primary/40 bg-primary/5 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div>
              <div className="flex items-center gap-2.5 text-primary font-mono text-xs uppercase tracking-wider font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                <span>The TrueHook Platform</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mt-2">
                Battle-Tested & Zero Overhead
              </h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Connect your platform via one API endpoint. TrueHook handles
                durability, fanout, retries, security, and observability.
              </p>

              <div className="mt-6 space-y-5">
                {COMPARISON_POINTS.map((point) => (
                  <div key={point.title} className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {point.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {point.solution}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-primary/30 bg-background/80 p-3.5 text-xs font-mono text-primary flex items-center justify-between">
              <span>Result: Guaranteed at-least-once delivery with zero maintenance.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
