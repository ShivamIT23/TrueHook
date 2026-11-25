import {
  Cpu,
  Database,
  Gauge,
  Layers,
  Network,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

const TECH_PILLARS = [
  {
    icon: Zap,
    title: "Engineered in Idiomatic Go",
    description:
      "Ultra-low memory footprint, minimal GC pause times, and bounded goroutine concurrency. Dispatches tens of thousands of outbound webhooks per second without sweating.",
  },
  {
    icon: Layers,
    title: "NATS JetStream Queue Engine",
    description:
      "High-throughput asynchronous stream processing with durable consumers, at-least-once message acknowledgments, and safe recovery from worker restarts.",
  },
  {
    icon: Database,
    title: "ACID Durability via PostgreSQL",
    description:
      "All applications, endpoints, published events, and attempt logs are strictly persisted in relational PostgreSQL with audited schema migrations. No phantom drops.",
  },
  {
    icon: ShieldCheck,
    title: "Zero-Trust SSRF Gateway",
    description:
      "Custom HTTP transport performs real-time DNS re-resolution right before socket dial, preventing DNS rebinding attacks and blocking internal VPC destinations.",
  },
];

const BENCHMARKS = [
  { label: "Dispatch Latency (P99)", value: "< 45ms", sub: "Event publish to dispatch" },
  { label: "Delivery Guarantee", value: "At-Least-Once", sub: "Zero silent payload drops" },
  { label: "SSRF Protection", value: "Layer 4 + 7", sub: "DNS re-validation & IP filtering" },
  { label: "Worker Architecture", value: "Bounded Go", sub: "Leak-free concurrency" },
];

export function ArchitectureSection() {
  return (
    <section className="py-16 md:py-24 border-b border-border bg-canvas">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            UNDER THE HOOD
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            Built on Battle-Tested Tech. Zero Bloat.
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            We avoided over-complicated distributed architectures. TrueHook is
            powered by Go, NATS JetStream, and PostgreSQL for maximum reliability
            and predictable performance.
          </SubPara>
        </div>

        {/* Benchmarks Metrics Banner */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BENCHMARKS.map((bench) => (
            <div
              key={bench.label}
              className="rounded-2xl border border-border bg-card/60 p-5 text-center space-y-1"
            >
              <div className="text-xs font-mono uppercase text-muted-foreground">
                {bench.label}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono">
                {bench.value}
              </div>
              <div className="text-[11px] text-primary font-medium">{bench.sub}</div>
            </div>
          ))}
        </div>

        {/* Tech Pillars Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {TECH_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-border bg-background/80 p-6 flex items-start gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="rounded-xl border border-border bg-secondary2/50 p-3 text-primary shrink-0">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
