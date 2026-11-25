import Link from "next/link";
import { Check, Shield, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

const TIERS = [
  {
    name: "Developer",
    price: "$0",
    frequency: "forever free",
    description: "Ideal for early-stage SaaS applications launching their first customer webhooks.",
    highlighted: false,
    cta: "Start Free",
    ctaHref: "http://localhost:3001/signup",
    features: [
      "Up to 50,000 deliveries / month",
      "3-day event & attempt log retention",
      "Automated exponential backoff retries",
      "HMAC-SHA256 signature verification",
      "SSRF VPC protection",
      "Community support",
    ],
  },
  {
    name: "Pro",
    price: "$49",
    frequency: "per month",
    description: "For growing platforms delivering production-critical events to customers.",
    highlighted: true,
    cta: "Get Started with Pro",
    ctaHref: "http://localhost:3001/signup",
    features: [
      "Up to 1,000,000 deliveries / month",
      "30-day attempt retention & payload inspect",
      "Configurable retry jitter schedules",
      "Per-endpoint concurrency isolation",
      "One-click batch event replay",
      "Email & Slack failure alerts",
      "Embeddable customer portal access",
      "Priority email support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    frequency: "billed annually",
    description: "Dedicated infrastructure, custom SLAs, and high-volume throughput for scale.",
    highlighted: false,
    cta: "Contact Enterprise",
    ctaHref: "/contact",
    features: [
      "Unlimited monthly webhook volume",
      "Custom log retention (up to 365 days)",
      "Dedicated NATS JetStream cluster",
      "Custom IP whitelisting / egress IPs",
      "99.99% uptime delivery SLA",
      "Dedicated Slack channel & 24/7 support",
      "Custom data residency (EU / US)",
      "SOC2 compliance documentation",
    ],
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-16 md:py-24 border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary font-mono text-xs"
          >
            TRANSPARENT PRICING
          </Badge>
          <Heading as="h2" size="4xl" weight="bold" className="text-foreground">
            Simple, Predictable Plans for Every Stage
          </Heading>
          <SubPara size="lg" className="text-muted-foreground text-balance">
            Start free, test your webhooks locally, and scale smoothly as your customer
            volume grows. No hidden fees.
          </SubPara>
        </div>

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-all duration-150 ${
                tier.highlighted
                  ? "border-primary bg-card/90 shadow-md ring-2 ring-primary/20 relative"
                  : "border-border bg-card/50 hover:border-primary/40"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-primary text-primary-foreground px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider shadow-xs">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-foreground font-mono">
                    {tier.name}
                  </h3>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-foreground font-mono">
                    {tier.price}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    / {tier.frequency}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {tier.description}
                </p>

                <div className="pt-4 border-t border-border space-y-3">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-foreground">
                    Included Capabilities:
                  </div>
                  <ul className="space-y-2.5 text-xs text-muted-foreground">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8">
                {/* Button with Hover Color Inversion and Scale 1.05 */}
                <Link
                  href={tier.ctaHref}
                  className={`w-full inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-[0.98] cursor-pointer shadow-xs ${
                    tier.highlighted
                      ? "bg-primary text-primary-foreground border border-primary hover:bg-primary-foreground hover:text-primary"
                      : "bg-canvas text-foreground border border-border hover:bg-foreground hover:text-background hover:border-foreground"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
