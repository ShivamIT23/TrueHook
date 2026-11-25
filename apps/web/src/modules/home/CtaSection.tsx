import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";

export function CtaSection() {
  return (
    <section className="py-20 md:py-28 bg-canvas">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card/80 p-8 sm:p-12 md:p-16 text-center space-y-6 shadow-sm relative overflow-hidden">
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-mono font-medium text-primary">
            <Zap className="h-3.5 w-3.5" />
            <span>Ship Reliable Webhooks Today</span>
          </div>

          <Heading
            as="h2"
            size="4xl"
            weight="bold"
            className="text-foreground max-w-2xl mx-auto text-balance"
          >
            Stop Maintaining Queues. Start Sending Reliable Webhooks.
          </Heading>

          <SubPara
            size="lg"
            className="text-muted-foreground max-w-xl mx-auto text-balance leading-relaxed"
          >
            Join engineering teams delivering outbound webhook events with
            guaranteed at-least-once delivery, zero SSRF risks, and automatic
            retry jitter. Set up in less than 5 minutes.
          </SubPara>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {/* Primary Button with Hover Color Inversion and Scale 1.05 */}
            <Link
              href="http://localhost:3001/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-primary bg-primary text-primary-foreground font-semibold px-8 py-3.5 text-sm transition-all duration-200 hover:scale-105 active:scale-[0.98] hover:bg-primary-foreground hover:text-primary shadow-sm cursor-pointer"
            >
              <span>Get Started Free — No Credit Card</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {/* Secondary Button with Hover Color Inversion and Scale 1.05 */}
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background text-foreground font-medium px-8 py-3.5 text-sm transition-all duration-200 hover:scale-105 active:scale-[0.98] hover:bg-foreground hover:text-background hover:border-foreground shadow-xs cursor-pointer"
            >
              <span>Talk to Engineering</span>
            </Link>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs font-mono text-muted-foreground border-t border-border/60">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Free tier: 50,000 deliveries/month
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              100% Data encryption in transit & rest
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Full REST API & SDKs
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
