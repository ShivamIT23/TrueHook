import {
  Calendar,
  FileText,
  KeyRound,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LegalNav } from "./LegalNav";

export function TermsContent() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <LegalNav />
      {/* Header */}
      <div className="mb-8">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px] mb-3"
        >
          LEGAL AGREEMENT & TERMS OF SERVICE
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Terms and Conditions
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-mono">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span>Last Updated & Effective: November 25, 2026</span>
          <span>•</span>
          <span>Version 2.0</span>
          <span>•</span>
          <span className="text-primary font-semibold">
            Global Multi-Jurisdiction Compliant
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10 text-sm text-muted-foreground leading-relaxed">
        {/* Important Technical Notice */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs text-foreground flex items-start gap-3 shadow-xs">
          <ShieldAlert className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">
              Essential Technical Notice on Webhook Delivery Semantics:
            </span>
            <p className="text-muted-foreground">
              TrueHook operates under <strong>at-least-once delivery</strong>{" "}
              guarantees. Customer webhook receiver endpoints must implement
              idempotency guards (such as caching processed Event IDs) to safely
              handle occasional duplicate transmissions caused by network
              timeouts, transient connection resets, or endpoint latency.
            </p>
          </div>
        </div>

        {/* Section 01 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">01.</span>
            Acceptance of Terms & Binding Agreement
          </h2>
          <p>
            These Terms and Conditions (&quot;Terms&quot;, &quot;Agreement&quot;)
            constitute a legally binding contract between you (whether an
            individual developer, business, or authorized corporate
            representative, referred to as &quot;Customer&quot;, &quot;User&quot;,
            &quot;you&quot;, or &quot;your&quot;) and TrueHook Technologies
            (&quot;TrueHook&quot;, &quot;we&quot;, &quot;us&quot;, or
            &quot;our&quot;).
          </p>
          <p>
            By creating an account, authenticating through our secure portal,
            publishing events via our HTTP APIs, configuring webhook
            destinations, or accessing our platform, you acknowledge that you
            have read, understood, and agree to be bound by these Terms, our{" "}
            <a href="/privacy" className="text-primary hover:underline font-mono">
              Privacy Policy
            </a>
            , our{" "}
            <a href="/cookies" className="text-primary hover:underline font-mono">
              Cookie Policy
            </a>
            , and our{" "}
            <a href="/refund" className="text-primary hover:underline font-mono">
              Refund & Cancellation Policy
            </a>
            .
          </p>
          <p>
            If you represent an organization or corporate entity, you affirm that
            you possess full legal authority under applicable laws—including the
            Indian Contract Act, 1872, the United States Uniform Commercial
            Code, and European Union corporate laws—to bind that entity to these
            Terms.
          </p>
        </section>

        {/* Section 02 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">02.</span>
            Account Registration & Authentication
          </h2>
          <p>
            TrueHook provides direct, secure account authentication using bcrypt-hashed
            credentials and cryptographically signed session tokens.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Supported Login Methods:</strong> You may register and sign
              in using your work Email address and Password.
            </li>
            <li>
              <strong>Session Tokens & JWTs:</strong> Authenticated
              sessions issue cryptographically signed JSON Web Tokens (JWTs).
              TrueHook backend APIs validate these tokens on every incoming request.
            </li>
            <li>
              <strong>Credential Custody:</strong> You are strictly responsible
              for safeguarding your login credentials. TrueHook staff and automated systems will never
              request your passwords or signing secrets in plain text.
            </li>
          </ul>
        </section>

        {/* Section 03 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">03.</span>
            Platform Services & Webhook Delivery Semantics
          </h2>
          <p>
            TrueHook provides reliable webhook infrastructure that enables
            applications to register endpoints, dispatch event payloads, track
            HTTP delivery attempts, verify cryptographic HMAC signatures, and
            replay historic transmissions.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>At-Least-Once Delivery:</strong> We engineer our delivery
              workers and NATS JetStream queues for maximum durability. However,
              TrueHook does not guarantee exactly-once delivery. Network latency,
              TCP keep-alive timeouts, or destination endpoint disconnects may
              cause delivery retries of previously received payloads.
            </li>
            <li>
              <strong>Stable Identifiers:</strong> Every published event is
              assigned an immutable, globally unique Event ID (UUIDv4). Every
              retry attempt maintains the exact original Event ID and payload
              bytes to ensure deterministic verification.
            </li>
            <li>
              <strong>Retry Backoff & Jitter:</strong> Transient delivery
              failures (HTTP 429, 500, 502, 503, 504, or network connection
              timeouts) trigger automated retries using exponential backoff with
              randomized jitter to prevent synchronized thundering-herd spikes on
              customer endpoints.
            </li>
            <li>
              <strong>HMAC-SHA256 Payload Signing:</strong> All outgoing webhook
              dispatches include cryptographic HMAC-SHA256 signatures and Unix
              timestamps in standard HTTP headers (e.g.{" "}
              <code>TrueHook-Signature</code>, <code>TrueHook-Timestamp</code>) so
              endpoints can verify payload authenticity and prevent replay
              attacks.
            </li>
          </ul>
        </section>

        {/* Section 04 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">04.</span>
            Acceptable Use Policy (AUP) & Security Obligations
          </h2>
          <p>
            You agree to use TrueHook strictly for legitimate software
            integration and webhook transport. You shall not, directly or
            indirectly:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>SSRF Attacks:</strong> Register webhook URLs that target
              loopback interfaces (<code>127.0.0.0/8</code>, <code>::1</code>),
              private RFC 1918 networks (<code>10.0.0.0/8</code>,{" "}
              <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>),
              link-local addresses (<code>169.254.0.0/16</code>), or cloud
              metadata endpoints (<code>169.254.169.254</code>). TrueHook
              actively re-resolves and blocks SSRF destinations before outbound
              socket connections.
            </li>
            <li>
              <strong>Malicious Dispatch:</strong> Publish payloads containing
              executable malware, ransomware, phishing lures, or unsolicited
              denial-of-service floods targeting third-party endpoints.
            </li>
            <li>
              <strong>Circumvention & Scraping:</strong> Bypass API rate limits,
              tamper with billing quotas, reverse engineer proprietary worker
              binaries, or probe undocumented internal endpoints.
            </li>
            <li>
              <strong>Compliance with Local Laws:</strong> Transmit content in
              violation of the Indian Information Technology Act 2000, the Indian
              Penal Code / Bharatiya Nyaya Sanhita, the European Union Digital
              Services Act, or the United States Computer Fraud and Abuse Act
              (CFAA).
            </li>
          </ul>
        </section>

        {/* Section 05 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">05.</span>
            Data Retrieval, Fetching & Customer Data Ownership
          </h2>
          <p>
            You retain absolute ownership of all event payloads, configuration
            metadata, and business data routed through TrueHook. TrueHook acts
            solely as a secure transport medium.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Programmatic Retrieval via REST API:</strong> You may at
              any time retrieve and fetch your application configurations,
              registered endpoints, published event streams, and detailed delivery
              attempt telemetry using authenticated TrueHook REST APIs (e.g.,{" "}
              <code>GET /api/v1/application</code>,{" "}
              <code>GET /api/v1/application/&#123;id&#125;/endpoint</code>,{" "}
              <code>GET /api/v1/application/&#123;id&#125;/deliveries</code>).
            </li>
            <li>
              <strong>Structured Data Export:</strong> Under international data
              portability standards (GDPR Article 20, California CPRA, and Section
              11 of the Indian DPDP Act 2023), you may request a consolidated,
              machine-readable JSON archive of your entire account history by
              contacting{" "}
              <a
                href="mailto:privacy@truehook.dev"
                className="text-primary hover:underline font-mono"
              >
                privacy@truehook.dev
              </a>
              . Export packages are generated and provided within 30 days.
            </li>
            <li>
              <strong>Delivery Telemetry Window:</strong> Individual HTTP attempt
              records, latency metrics, and response bodies are available for
              interactive inspection and retrieval in the Customer Dashboard for
              a rolling window of <strong>30 days</strong>, after which detailed
              payload snippets are automatically pruned.
            </li>
          </ul>
        </section>

        {/* Section 06 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">06.</span>
            Account Deletion, Termination & Permanent Erasure
          </h2>
          <p>
            You have the absolute right to terminate your account and demand the
            complete, irreversible erasure of all personal and operational data
            at any time.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Self-Serve Deletion:</strong> You can initiate full account
              deletion directly within the Customer Dashboard under{" "}
              <em>Settings → Danger Zone</em>, or by submitting a signed written
              deletion notice to{" "}
              <a
                href="mailto:privacy@truehook.dev"
                className="text-primary hover:underline font-mono"
              >
                privacy@truehook.dev
              </a>
              .
            </li>
            <li>
              <strong>Cascade Deletion Process:</strong> Upon receiving an
              account deletion trigger:
              <ol className="list-decimal pl-5 mt-1 space-y-1">
                <li>
                  All active API keys, endpoint dispatch triggers, and queued
                  retry workers are immediately revoked and stopped.
                </li>
                <li>
                  All application records, endpoint configurations, signing
                  secrets, and event payloads are purged from production PostgreSQL
                  and NATS JetStream storage.
                </li>
                <li>
                  Your user identity and account credentials are permanently
                  erased from identity systems.
                </li>
                <li>
                  Residual cryptographic backup archives are scrubbed and
                  overwritten according to our automated 30-day snapshot rotation
                  schedule.
                </li>
              </ol>
            </li>
            <li>
              <strong>Suspension for Breach:</strong> TrueHook reserves the right
              to immediately suspend or terminate accounts that actively engage in
              SSRF attacks, denial-of-service floods, or credit card fraud.
            </li>
          </ul>
        </section>

        {/* Section 07 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">07.</span>
            Subscription Plans, Quotas & Invoicing
          </h2>
          <p>
            TrueHook offers free community tiers and paid subscription plans.
            Billing terms are governed by our{" "}
            <a href="/refund" className="text-primary hover:underline font-mono">
              Refund & Cancellation Policy
            </a>
            :
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Plan Quotas:</strong> Subscription tiers specify monthly
              event volumes, active endpoint limits, and concurrency caps. Usage
              exceeding allocated plan limits may incur overage fees or be queued
              pursuant to your account settings.
            </li>
            <li>
              <strong>Recurring Debits:</strong> Subscriptions renew automatically
              at the conclusion of each monthly or annual cycle. In compliance
              with Reserve Bank of India (RBI) e-mandate directives and global
              consumer payment guidelines, renewal notices and mandate options
              are provided prior to recurring card deductions.
            </li>
            <li>
              <strong>14-Day Money-Back Guarantee:</strong> Initial paid upgrades
              are backed by an unconditional 14-day refund window.
            </li>
          </ul>
        </section>

        {/* Section 08 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">08.</span>
            Intellectual Property Rights
          </h2>
          <p>
            TrueHook, the TrueHook logo, our dispatch architecture, dashboard
            source code, and documentation represent the intellectual property of
            TrueHook Technologies. You are granted a revocable, non-exclusive,
            non-transferable worldwide license to access our platform APIs and
            documentation in accordance with these Terms. You retain all right,
            title, and interest in and to your application event payloads.
          </p>
        </section>

        {/* Section 09 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">09.</span>
            Disclaimers & Limitation of Liability
          </h2>
          <p>
            TO THE FULLEST EXTENT PERMISSIBLE UNDER APPLICABLE LAW, TRUEHOOK IS
            PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT
            WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT
            WEBHOOK DISPATCHES WILL BE UNINTERRUPTED, BUG-FREE, OR FREE FROM
            INTERNET TRANSIT DELAYS.
          </p>
          <p>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW (INCLUDING THE INDIAN CONTRACT
            ACT, 1872, AND INTERNATIONAL COMMERCIAL STATUTES), IN NO EVENT SHALL
            TRUEHOOK, ITS DIRECTORS, EMPLOYEES, OR AFFILIATES BE LIABLE FOR
            INDIRECT, PUNITIVE, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES,
            INCLUDING LOSS OF PROFITS, DATA, OR BUSINESS INTERRUPTION. OUR TOTAL
            AGGREGATE LIABILITY UNDER ANY CLAIM ARISING OUT OF THESE TERMS SHALL
            NOT EXCEED THE TOTAL AMOUNT PAID BY YOU TO TRUEHOOK IN THE TWELVE (12)
            MONTHS IMMEDIATELY PRECEDING THE INCIDENT.
          </p>
        </section>

        {/* Section 10 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">10.</span>
            Governing Law, Dispute Resolution & Statutory Redressal
          </h2>
          <p>
            <strong>For Customers in India & Asia-Pacific:</strong> These Terms
            shall be governed by and construed in accordance with the laws of the
            Republic of India. Any legal dispute, controversy, or claim arising
            out of or relating to these Terms shall be subject to the exclusive
            jurisdiction of the competent courts located in Bengaluru, Karnataka,
            India.
          </p>
          <p>
            <strong>For International Customers:</strong> For customers
            accessing the platform from the European Union, United Kingdom, or
            the Americas, mandatory statutory consumer protections under local
            jurisdictions (e.g. EU Consumer Rights Directive, UK Consumer Rights
            Act) remain unaffected by this choice of law.
          </p>
          <p>
            <strong>Statutory Grievance Redressal (DPDP Act, 2023):</strong> In
            accordance with Section 13 of the Indian Digital Personal Data
            Protection Act, 2023, and Rule 3(2) of the Information Technology
            (Intermediary Guidelines) Rules, 2021, any legal grievance or
            dispute regarding data handling or platform access may be addressed
            directly to our Grievance Officer:
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs space-y-1 text-foreground">
            <p className="font-semibold text-primary">
              Grievance Redressal Officer:
            </p>
            <p>Title: Data Protection & Legal Compliance Cell</p>
            <p>Email: grievance@truehook.dev</p>
            <p>Corporate Office: TrueHook Technologies, Bengaluru, Karnataka, India</p>
            <p className="text-muted-foreground mt-1">
              Response SLA: All grievances acknowledged within 48 hours and resolved
              within 30 calendar days.
            </p>
          </div>
        </section>

        {/* Section 11 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">11.</span>
            Modifications & Contact
          </h2>
          <p>
            We may revise these Terms from time to time to reflect evolving
            statutory requirements or infrastructure enhancements. Material
            updates will be announced via your registered email address
            and the Customer Dashboard at least 15 days prior to taking effect.
          </p>
          <p>
            For legal inquiries, contract amendments, or enterprise agreements,
            please reach out to our legal team:
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs space-y-1 text-foreground">
            <p>Legal Counsel: legal@truehook.dev</p>
            <p>Privacy & Data Requests: privacy@truehook.dev</p>
            <p>Billing & Invoices: billing@truehook.dev</p>
          </div>
        </section>
      </div>
    </div>
  );
}
