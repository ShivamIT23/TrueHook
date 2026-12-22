import {
  Calendar,
  DollarSign,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LegalNav } from "./LegalNav";

export function RefundContent() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <LegalNav />
      {/* Header */}
      <div className="mb-8">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px] mb-3"
        >
          BILLING, REFUND & CANCELLATION GUARANTEE
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Refund & Cancellation Policy
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-mono">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span>Last Updated & Effective: November 25, 2026</span>
          <span>•</span>
          <span>Version 2.0</span>
          <span>•</span>
          <span className="text-primary font-semibold">
            Compliant with Indian Consumer Protection Rules & Global Standards
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10 text-sm text-muted-foreground leading-relaxed">
        {/* Core Guarantee Highlight */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs text-foreground flex items-start gap-3 shadow-xs">
          <DollarSign className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">
              14-Day 100% Satisfaction Money-Back Guarantee:
            </span>
            <p className="text-muted-foreground">
              If you upgrade to any paid TrueHook monthly or annual plan and
              determine that our webhook delivery engine, retry schedules, or
              telemetry APIs do not satisfy your technical standards, contact us
              within 14 days of purchase for a complete, 100% refund—no
              justification or hassle required.
            </p>
          </div>
        </div>

        {/* Section 01 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">01.</span>
            Transparent Developer Billing Philosophy
          </h2>
          <p>
            At TrueHook, our billing is engineered to be developer-friendly,
            transparent, and free of hidden lock-ins. We provide a generous,
            perpetual Free Developer Tier so engineering teams can fully test and
            validate webhook fanout, retry policies, HMAC-SHA256 signature
            computation, and SSRF protections before committing financial
            resources.
          </p>
          <p>
            This Refund & Cancellation Policy applies to all paid subscriptions,
            usage overage billings, and custom enterprise agreements entered
            into through TrueHook Technologies (&quot;TrueHook&quot;,
            &quot;we&quot;, &quot;us&quot;).
          </p>
        </section>

        {/* Section 02 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">02.</span>
            14-Day Money-Back Guarantee (Initial Purchases)
          </h2>
          <p>
            For all initial paid tier activations (Developer Pro, Team, or
            Enterprise):
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>14-Day Window:</strong> You are eligible for a{" "}
              <strong>100% full refund</strong> if requested within fourteen
              (14) calendar days from the date of the initial payment transaction.
            </li>
            <li>
              <strong>Complete Reimbursement:</strong> Refunds cover the full base
              subscription fee charged for the active billing cycle.
            </li>
            <li>
              <strong>No Arbitrary Justification:</strong> You do not need to
              prove fault or error; simply notify our billing team. Any technical
              feedback you choose to share is appreciated to help us improve our
              engine.
            </li>
          </ul>
        </section>

        {/* Section 03 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">03.</span>
            SLA Service Level Objective (SLO) Downtime Credits
          </h2>
          <p>
            TrueHook commits to a{" "}
            <strong>99.95% monthly uptime service level objective</strong> for
            our core outbound webhook dispatch pipeline and delivery retry
            workers.
          </p>
          <p>
            In the event that unplanned platform downtime reduces monthly uptime
            below our committed SLO, paid subscribers are entitled to service
            credits applied directly to their subsequent billing invoice:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-border">
              <thead>
                <tr className="bg-secondary2/50 text-foreground">
                  <th className="p-2.5 border border-border">Monthly Uptime</th>
                  <th className="p-2.5 border border-border">
                    Service Credit Percentage
                  </th>
                  <th className="p-2.5 border border-border">Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-2.5 font-mono text-foreground border border-border">
                    99.0% to 99.95%
                  </td>
                  <td className="p-2.5 font-semibold text-primary border border-border">
                    10% Credit
                  </td>
                  <td className="p-2.5 border border-border">
                    Applied to next monthly subscription invoice
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono text-foreground border border-border">
                    95.0% to 98.99%
                  </td>
                  <td className="p-2.5 font-semibold text-primary border border-border">
                    25% Credit
                  </td>
                  <td className="p-2.5 border border-border">
                    Applied to next monthly subscription invoice
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono text-foreground border border-border">
                    &lt; 95.0%
                  </td>
                  <td className="p-2.5 font-semibold text-primary border border-border">
                    50% Credit
                  </td>
                  <td className="p-2.5 border border-border">
                    Applied to next monthly subscription invoice or refunded on request
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            *Downtime calculations exclude scheduled maintenance windows
            announced at least 48 hours in advance or network outages caused by
            the customer&apos;s destination endpoint hosting providers.
          </p>
        </section>

        {/* Section 04 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">04.</span>
            Subscription Cancellation & Sunset Terms
          </h2>
          <p>
            You may cancel your paid TrueHook subscription at any time with
            immediate effect:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Self-Serve Cancellation:</strong> Navigate to{" "}
              <em>Settings → Subscription & Billing</em> in the Customer Dashboard
              and click <strong>Cancel Subscription</strong>.
            </li>
            <li>
              <strong>Active Period Retention:</strong> Upon cancellation, your
              account remains on your paid tier with all premium features, quotas,
              and concurrency limits active through the end of your current paid
              billing cycle.
            </li>
            <li>
              <strong>No Automatic Renewal:</strong> No further charges will be
              debited after your active billing cycle concludes.
            </li>
            <li>
              <strong>Zero Cancellation Penalties:</strong> There are no exit
              fees, cancellation penalties, or account termination surcharges.
            </li>
          </ul>
        </section>

        {/* Section 05 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">05.</span>
            Compliance with Indian Laws & E-Commerce Mandates
          </h2>
          <p>
            For transactions initiated in the Republic of India, this policy
            strictly complies with:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>
                Consumer Protection (E-Commerce) Rules, 2020 & Consumer
                Protection Act, 2019:
              </strong>{" "}
              Transparent pre-purchase pricing displays including applicable GST,
              no hidden automated add-ons, accessible dispute redressal, and
              prompt refund reversals.
            </li>
            <li>
              <strong>Reserve Bank of India (RBI) e-Mandate Framework:</strong>{" "}
              All recurring payment mandates via Indian debit cards, credit
              cards, or UPI Autopay comply with RBI pre-debit notifications and
              opt-out mandates. You maintain the right to revoke recurring
              standing instructions through your issuing bank or our billing
              portal.
            </li>
            <li>
              <strong>GST Invoicing & Credit Notes:</strong> All refunds issued to
              Indian business entities receive a formal GST Credit Note
              compliant with the Central Goods and Services Tax Act, 2017.
            </li>
          </ul>
        </section>

        {/* Section 06 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">06.</span>
            Compliance with International Consumer Regulations
          </h2>
          <p>
            <strong>For European Union & United Kingdom Customers:</strong> Under
            the EU Consumer Rights Directive (Directive 2011/83/EU) and the UK
            Consumer Contracts Regulations, digital service consumers hold a
            statutory 14-day right of withdrawal from the date of initial
            purchase. TrueHook&apos;s 14-day money-back guarantee fully satisfies
            and exceeds these statutory withdrawal protections.
          </p>
          <p>
            <strong>For United States & Global Customers:</strong> All
            transactions adhere to major credit card scheme rules (Visa,
            Mastercard, American Express) regarding transparent subscription
            billing, explicit opt-in renewals, and dispute mitigation.
          </p>
        </section>

        {/* Section 07 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">07.</span>
            Refund Processing Methods & Turnaround Timelines
          </h2>
          <p>
            All approved refunds are credited directly back to the original
            source payment method:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Credit / Debit Cards (Stripe / Razorpay):</strong> Initiated
              within 2 business days; appears on your bank statement within{" "}
              <strong>5 to 7 business days</strong> depending on your card issuer.
            </li>
            <li>
              <strong>UPI & NetBanking (India):</strong> Refunded via Razorpay
              within <strong>24 to 48 business hours</strong> directly to your
              linked bank account.
            </li>
            <li>
              <strong>International Wire / ACH (Enterprise):</strong> Remitted
              within 5 business days pursuant to your Enterprise Service Agreement.
            </li>
          </ul>
        </section>

        {/* Section 08 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">08.</span>
            Non-Refundable Circumstances & Chargebacks
          </h2>
          <p>
            Refunds are not granted under the following exceptional conditions:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Acceptable Use Policy Violations:</strong> Accounts
              terminated due to deliberate malicious activity, including SSRF
              exploitation, unauthorized internal network scanning, malware
              payload transmission, or credit card fraud.
            </li>
            <li>
              <strong>Legitimately Dispatched Overage Volumes:</strong> Metered
              outbound webhook dispatches consumed beyond base plan limits after
              the initial 14-day satisfaction window has concluded.
            </li>
            <li>
              <strong>Pre-Emptive Chargebacks:</strong> We strongly encourage you
              to contact our billing team first. TrueHook issues refunds promptly;
              fraudulent chargebacks may result in immediate API key suspension.
            </li>
          </ul>
        </section>

        {/* Section 09 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">09.</span>
            How to Submit a Refund or Credit Request
          </h2>
          <p>
            To initiate a refund request under our 14-day satisfaction guarantee
            or claim SLA downtime service credits, contact our billing team:
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs space-y-1 text-foreground">
            <p className="font-semibold text-primary">Direct Billing Contact:</p>
            <p>
              To:{" "}
              <a
                href="mailto:billing@truehook.dev"
                className="text-primary hover:underline"
              >
                billing@truehook.dev
              </a>
            </p>
            <p>Subject: Refund Request - [Your Organization Name / Registered Email]</p>
            <p>Details: TrueHook Account UUID or Invoice Number</p>
            <p className="text-muted-foreground mt-2">
              SLA: Every billing inquiry is reviewed by an engineer and responded
              to within 24 business hours.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
