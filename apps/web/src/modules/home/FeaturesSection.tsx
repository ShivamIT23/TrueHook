import {
  Activity,
  CheckCircle,
  Database,
  Eye,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Split,
  Timer,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

const FEATURES = [
  {
    icon: RefreshCw,
    title: "At-Least-Once Delivery Engine",
    description:
      "Every outbound event is persisted in durable PostgreSQL and processed via NATS JetStream. We never drop payloads silently, and every retry uses the same immutable event ID.",
    tag: "Core Durability",
  },
  {
    icon: Timer,
    title: "Exponential Backoff & Full Jitter",
    description:
      "Naive retries cause thundering herds. TrueHook calculates exponential backoff with full jitter to protect your customers' endpoints from cascade crashes.",
    tag: "Traffic Protection",
  },
  {
    icon: Shield,
    title: "SSRF & Network Shield",
    description:
      "Strict destination validation blocks attempts to target private subnets, loopback addresses (127.0.0.1), link-local ranges, or cloud metadata endpoints (169.254.169.254).",
    tag: "VPC Security",
  },
  {
    icon: Lock,
    title: "HMAC-SHA256 Signatures",
    description:
      "Every HTTP request carries a timestamped HMAC-SHA256 signature in the TrueHook-Signature header, preventing man-in-the-middle and replay attacks.",
    tag: "Authenticity",
  },
  {
    icon: Activity,
    title: "Deep Attempt Telemetry",
    description:
      "Inspect the exact HTTP status code, request duration in milliseconds, filtered headers, and response payload for every single delivery attempt.",
    tag: "Observability",
  },
  {
    icon: RotateCcw,
    title: "One-Click Instant Replay",
    description:
      "When a customer endpoint experiences an outage, replay past events individually or in batches without generating duplicate event IDs, preserving idempotency.",
    tag: "Disaster Recovery",
  },
  {
    icon: Split,
    title: "Per-Endpoint Isolation",
    description:
      "A failing or slow customer destination will never block, delay, or starve events destined for other customers. Isolated concurrency protects all tenants.",
    tag: "Fair Queuing",
  },
  {
    icon: Users,
    title: "Customer Self-Service Portal",
    description:
      "Give your customers an embedded or hosted portal to manage their webhook URLs, test payloads, inspect delivery logs, and resolve issues without contacting support.",
    tag: "Support Reduction",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 md:py-24 border-b border-border bg-canvas">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            ENTERPRISE CAPABILITIES
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            Everything Required to Send Webhooks Reliably
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            Engineered specifically for companies delivering critical notifications
            and data streams to external developer endpoints.
          </SubPara>
        </div>

        {/* Feature Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-all duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="rounded-xl border border-border bg-secondary2/50 p-2.5 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
                      {feat.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60 text-[11px] font-mono text-primary flex items-center gap-1">
                  <span>Production Ready</span>
                  <span>→</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
