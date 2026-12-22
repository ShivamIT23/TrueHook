import {
  Calendar,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LegalNav } from "./LegalNav";

export function PrivacyContent() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <LegalNav />
      {/* Header */}
      <div className="mb-8">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px] mb-3"
        >
          GLOBAL PRIVACY POLICY & DATA PROTECTION NOTICE
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-mono">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span>Last Updated & Effective: November 25, 2026</span>
          <span>•</span>
          <span>Version 2.0</span>
          <span>•</span>
          <span className="text-primary font-semibold">
            DPDP Act (India), GDPR (EU/UK), CCPA Compliant
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10 text-sm text-muted-foreground leading-relaxed">
        {/* Absolute Zero Payload Monetization Guarantee */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs text-foreground flex items-start gap-3 shadow-xs">
          <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">
              Zero Payload Monetization & AI Model Training Prohibition:
            </span>
            <p className="text-muted-foreground">
              TrueHook operates purely as a high-performance outbound webhook
              dispatch and delivery pipeline. We{" "}
              <strong>
                never sell, rent, monetize, inspect, or disclose customer event
                payloads
              </strong>
              , and we <strong>never</strong> use event bodies, customer
              identities, or delivery metadata to train machine learning or
              artificial intelligence models.
            </p>
          </div>
        </div>

        {/* Section 01 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">01.</span>
            Scope, Entities & Roles (Data Fiduciary / Data Controller)
          </h2>
          <p>
            TrueHook Technologies (&quot;TrueHook&quot;, &quot;we&quot;,
            &quot;us&quot;, or &quot;our&quot;) is committed to protecting your
            privacy in strict compliance with the Indian{" "}
            <strong>
              Digital Personal Data Protection Act, 2023 (DPDP Act)
            </strong>
            , the European Union & United Kingdom{" "}
            <strong>
              General Data Protection Regulation (GDPR / UK GDPR)
            </strong>
            , the{" "}
            <strong>
              California Consumer Privacy Act / California Privacy Rights Act
              (CCPA / CPRA)
            </strong>
            , and international data privacy statutes.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Data Fiduciary / Data Controller:</strong> With respect to
              your account credentials, contact information, billing records, and
              portal telemetry, TrueHook acts as the Data Fiduciary (under Indian
              law) and Data Controller (under GDPR).
            </li>
            <li>
              <strong>Data Processor / Intermediary:</strong> With respect to the
              arbitrary JSON webhook event payloads dispatched by your
              applications to third-party endpoints, TrueHook acts as a Data
              Processor and Intermediary executing instructions on your behalf.
            </li>
          </ul>
        </section>

        {/* Section 02 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">02.</span>
            Personal Data We Collect & How It Is Collected
          </h2>
          <p>
            We collect personal data through your direct interactions, automated
            system metrics, and platform usage:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-border">
              <thead>
                <tr className="bg-secondary2/50 text-foreground">
                  <th className="p-2.5 border border-border">Category</th>
                  <th className="p-2.5 border border-border">
                    Specific Data Elements
                  </th>
                  <th className="p-2.5 border border-border">Purpose & Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-2.5 font-semibold text-foreground border border-border">
                    Account & Profile
                  </td>
                  <td className="p-2.5 border border-border">
                    Full name, email address, profile avatar URL, unique User
                    UUID.
                  </td>
                  <td className="p-2.5 border border-border">
                    Account creation, session authentication, and portal
                    identity management.
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-foreground border border-border">
                    OAuth SSO Identity
                  </td>
                  <td className="p-2.5 border border-border">
                    Google ID, GitHub User ID, Apple Subject Identifier (sub),
                    verified OAuth email addresses.
                  </td>
                  <td className="p-2.5 border border-border">
                    Single Sign-On authentication when you choose to connect with
                    Google, GitHub, or Apple.
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-foreground border border-border">
                    Phone & SMS OTP
                  </td>
                  <td className="p-2.5 border border-border">
                    Mobile telephone number, E.164 country dial code, SMS
                    verification timestamps.
                  </td>
                  <td className="p-2.5 border border-border">
                    Account security and critical incident notifications.
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-foreground border border-border">
                    Webhook Configurations
                  </td>
                  <td className="p-2.5 border border-border">
                    Destination HTTPS URLs, subscribed event types, rate limit
                    thresholds, HMAC-SHA256 signing secrets.
                  </td>
                  <td className="p-2.5 border border-border">
                    Executing webhook dispatch and cryptographic signature
                    generation. Secrets are encrypted with AES-256 at rest.
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-foreground border border-border">
                    Telemetry & HTTP Logs
                  </td>
                  <td className="p-2.5 border border-border">
                    HTTP response status codes, execution duration (ms), IP
                    addresses of destination servers, response headers, attempt
                    timestamps.
                  </td>
                  <td className="p-2.5 border border-border">
                    Diagnostic delivery inspection in the Customer Dashboard;
                    purged automatically after 30 days.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 03 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">03.</span>
            Lawful Grounds for Processing
          </h2>
          <p>
            Under Section 4 of the Indian DPDP Act 2023, Article 6 of the EU
            GDPR, and applicable international laws, we process your personal
            data only when a recognized lawful basis exists:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Performance of Contract:</strong> Providing our webhook
              dispatch infrastructure, computing HMAC-SHA256 signatures,
              managing endpoint retries, and hosting customer dashboards.
            </li>
            <li>
              <strong>Consent:</strong> Freely given, specific, and informed
              consent granted during sign-up. Consent
              can be withdrawn at any time by deleting your account.
            </li>
            <li>
              <strong>Legitimate Interests:</strong> Defending against
              Server-Side Request Forgery (SSRF), detecting brute-force API key
              theft, maintaining NATS queue health, and mitigating spam floods.
            </li>
            <li>
              <strong>Legal Compliance:</strong> Maintaining tax, billing, and
              corporate financial records required under Indian taxation statutes
              (GST) and international invoicing mandates.
            </li>
          </ul>
        </section>

        {/* Section 04 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">04.</span>
            Data Storage, Encryption & Security Architecture
          </h2>
          <p>
            TrueHook implements strict technical and organizational measures
            (TOMs) satisfying Section 8(5) of the Indian DPDP Act, the IT
            (Reasonable Security Practices) Rules 2011, and GDPR Article 32:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>TLS 1.3 in Transit:</strong> All HTTP API calls,
              authentication exchanges, and outbound webhook delivery requests
              mandate TLS 1.3 or TLS 1.2 with perfect forward secrecy.
            </li>
            <li>
              <strong>AES-256 at Rest:</strong> Customer records, PostgreSQL
              tables, and NATS JetStream log files are encrypted at rest using
              hardware-accelerated AES-256 encryption.
            </li>
            <li>
              <strong>Signing Secret Isolation:</strong> Webhook signing secrets
              used to generate HMAC-SHA256 signatures are encrypted using distinct
              cryptographic keys and are never exposed in browser APIs, public
              HTTP responses, or application log files.
            </li>
            <li>
              <strong>SSRF Defense-in-Depth:</strong> Every customer webhook URL
              undergoes strict pre-dispatch DNS resolution and destination socket
              validation to permanently prevent SSRF into loopback, RFC 1918
              intranets, or cloud metadata endpoints.
            </li>
          </ul>
        </section>

        {/* Section 05 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">05.</span>
            Third-Party Sub-Processors & International Data Transfers
          </h2>
          <p>
            We engage vetted third-party sub-processors to deliver core
            services. All sub-processors are bound by written Data Processing
            Agreements (DPAs) with strict security covenants:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Cloud & Database Providers (AWS / Supabase / Neon):</strong>{" "}
              Encrypted cloud infrastructure, managed PostgreSQL databases, and
              durable NATS JetStream message brokers.
            </li>
            <li>
              <strong>Payment Gateways (Stripe / Razorpay):</strong> PCI-DSS
              Level 1 certified payment processing for paid developer
              subscriptions. TrueHook never stores raw credit or debit card
              numbers.
            </li>
          </ul>
          <p className="mt-2">
            <strong>Cross-Border Data Transfers:</strong> When personal data is
            transferred outside of India or the European Economic Area, we
            utilize Standard Contractual Clauses (SCCs) approved by the European
            Commission and adhere to the transfer guidelines notified under
            Section 16 of the Indian DPDP Act 2023.
          </p>
        </section>

        {/* Section 06 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">06.</span>
            Data Retrieval, Fetching & Portability (Your Access Rights)
          </h2>
          <p>
            You have the absolute legal right to access, inspect, fetch, and
            retrieve all personal data and configuration metadata stored about
            you:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Instant Programmatic Retrieval via REST API:</strong> You
              may query our live authenticated APIs at any time using your API
              key or session token:
              <ul className="list-disc pl-5 mt-1 space-y-1 font-mono text-xs">
                <li>
                  <code>GET /api/v1/api</code>: Fetch all active API keys and
                  credit usage telemetry.
                </li>
                <li>
                  <code>GET /api/v1/application</code>: Retrieve all registered
                  applications.
                </li>
                <li>
                  <code>GET /api/v1/application/&#123;id&#125;/endpoint</code>:
                  Fetch all registered destination webhook URLs.
                </li>
                <li>
                  <code>GET /api/v1/application/&#123;id&#125;/events</code>:
                  Retrieve published event records and delivery states.
                </li>
                <li>
                  <code>GET /api/v1/application/&#123;id&#125;/deliveries</code>:
                  Inspect detailed attempt timestamps, status codes, and latency.
                </li>
              </ul>
            </li>
            <li>
              <strong>Machine-Readable Archive Export:</strong> Under GDPR Article
              20 and Section 11 of the Indian DPDP Act 2023, you may request a
              consolidated, portable JSON export containing your user profile,
              application definitions, endpoint configurations, and historic
              event metadata by emailing{" "}
              <a
                href="mailto:privacy@truehook.dev"
                className="text-primary hover:underline font-mono"
              >
                privacy@truehook.dev
              </a>
              . Export packages are generated and provided within 30 days free of
              charge.
            </li>
          </ul>
        </section>

        {/* Section 07 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">07.</span>
            Account Deletion, Erasure & &quot;Right to be Forgotten&quot;
          </h2>
          <p>
            You have the right to demand the permanent and irreversible erasure
            of your account and personal data across all TrueHook systems:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Self-Serve Account Deletion:</strong> You can delete your
              account at any time directly through the Customer Dashboard by
              navigating to <em>Settings → Danger Zone → Delete Account</em>.
            </li>
            <li>
              <strong>Written Erasure Request:</strong> You may also email a
              formal deletion request to{" "}
              <a
                href="mailto:privacy@truehook.dev"
                className="text-primary hover:underline font-mono"
              >
                privacy@truehook.dev
              </a>{" "}
              from your registered account email address.
            </li>
            <li>
              <strong>Automated Cascade Deletion Execution:</strong> Upon account
              deletion:
              <ol className="list-decimal pl-5 mt-1 space-y-1">
                <li>
                  All active dispatch queues and outbound delivery workers are
                  halted immediately.
                </li>
                <li>
                  Your applications, registered endpoints, event payloads,
                  signing secrets, and attempt logs are deleted from production
                  PostgreSQL databases.
                </li>
                <li>
                  All user profile data, session credentials, and API keys
                  are permanently deleted from production systems.
                </li>
                <li>
                  Residual cryptographic backup archives are scrubbed and
                  permanently purged within our standard 30-day snapshot
                  lifecycle.
                </li>
              </ol>
            </li>
          </ul>
        </section>

        {/* Section 08 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">08.</span>
            Specific Rights for Citizens of India (DPDP Act, 2023)
          </h2>
          <p>
            If you reside in the Republic of India, the Digital Personal Data
            Protection Act, 2023 grants you specific statutory rights as a Data
            Principal:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Right to Access Information (Section 11):</strong> Right to
              obtain a summary of personal data being processed, processing
              purposes, and identities of all sub-processors.
            </li>
            <li>
              <strong>Right to Correction & Erasure (Section 12):</strong> Right
              to rectify inaccurate or misleading personal data, complete
              incomplete records, and demand complete erasure when purpose is
              satisfied.
            </li>
            <li>
              <strong>Right of Grievance Redressal (Section 13):</strong> Right
              to have complaints resolved by our designated Grievance Redressal
              Officer prior to approaching the Data Protection Board of India.
            </li>
            <li>
              <strong>Right to Nominate (Section 14):</strong> Right to nominate
              another individual to exercise your data rights in the event of
              death or legal incapacity.
            </li>
          </ul>

          {/* Statutory Grievance Redressal Officer Contact Box */}
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 mt-4 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
              <Scale className="h-4 w-4" />
              <span>Statutory Grievance Redressal Officer (DPDP Act, 2023)</span>
            </div>
            <p className="text-xs text-foreground font-mono">
              In accordance with Section 13(1) of the DPDP Act 2023 and the IT
              Rules 2021, you may contact our designated Grievance Officer:
            </p>
            <div className="font-mono text-xs space-y-1 text-foreground pt-1">
              <p>
                <strong>Designation:</strong> Head of Data Protection &
                Grievance Cell
              </p>
              <p>
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:grievance@truehook.dev"
                  className="text-primary hover:underline font-semibold"
                >
                  grievance@truehook.dev
                </a>
              </p>
              <p>
                <strong>Postal Address:</strong> TrueHook Technologies,
                Bengaluru, Karnataka, India
              </p>
              <p>
                <strong>Statutory Response Turnaround:</strong> Acknowledgment
                within 48 hours; full resolution within 30 calendar days.
              </p>
            </div>
          </div>
        </section>

        {/* Section 09 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">09.</span>
            Specific Rights for EU, UK & California Residents (GDPR & CCPA)
          </h2>
          <p>
            <strong>For European Economic Area & UK Users (GDPR / UK GDPR):</strong>{" "}
            You possess statutory rights under Articles 15 through 22, including
            the right to access, rectify, erase (&quot;right to be
            forgotten&quot;), restrict processing, object to legitimate interest
            balancing, and lodge complaints with your national Data Protection
            Authority (DPA).
          </p>
          <p>
            <strong>For California Consumers (CCPA / CPRA):</strong> You have the
            right to know what personal information we collect, the right to
            delete personal information, the right to correct inaccurate
            personal data, and the right to freedom from discrimination for
            exercising privacy rights.
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs text-foreground">
            <p className="font-semibold text-primary">
              Notice of No Sale or Sharing:
            </p>
            <p className="text-muted-foreground mt-1">
              TrueHook does NOT sell, rent, monetize, or share personal
              information with third parties for cross-context behavioral
              advertising, and has not done so in the preceding twelve (12)
              months.
            </p>
          </div>
        </section>

        {/* Section 10 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">10.</span>
            Cookies, Local Storage & Session Authentication
          </h2>
          <p>
            TrueHook does not employ intrusive third-party advertising cookies or
            cross-site tracking beacons. We use strictly necessary technical
            storage mechanisms:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Session Tokens:</strong> Cryptographically signed
              JWTs stored in browser memory or local storage to verify
              authentication on API requests.
            </li>
            <li>
              <strong>Local Storage Keys:</strong> Client browser storage keys
              such as <code>truehook_token</code> (session bearer token),{" "}
              <code>truehook_user</code> (cached user profile), and{" "}
              <code>truehook_selected_app</code> (active webhook application
              selection).
            </li>
            <li>
              <strong>Theme Preference:</strong> A lightweight local token storing
              your selected display theme mode.
            </li>
          </ul>
          <p>
            For a complete breakdown of every browser storage key, retention
            duration, and how to manage or clear them, see our{" "}
            <a href="/cookies" className="text-primary hover:underline font-mono">
              Cookie Policy
            </a>
            .
          </p>
        </section>

        {/* Section 11 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">11.</span>
            Privacy Inquiries & Data Subject Requests
          </h2>
          <p>
            To exercise your right to access, fetch, rectify, or delete your
            data, or for any privacy-related inquiry, contact our Data
            Protection Team:
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs space-y-1 text-foreground">
            <p>Data Protection Office: privacy@truehook.dev</p>
            <p>Indian Grievance Officer: grievance@truehook.dev</p>
            <p>Legal Team: legal@truehook.dev</p>
          </div>
        </section>
      </div>
    </div>
  );
}
