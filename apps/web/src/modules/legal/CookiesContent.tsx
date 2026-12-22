import { Calendar, Cookie, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LegalNav } from "./LegalNav";

interface StorageEntry {
  key: string;
  mechanism: string;
  category: string;
  purpose: string;
  retention: string;
}

const STORAGE_ENTRIES: StorageEntry[] = [
  {
    key: "truehook_token",
    mechanism: "localStorage",
    category: "Strictly Necessary",
    purpose:
      "Stores the authenticated session bearer token (JWT) so the Customer Dashboard can authorize API requests.",
    retention: "Until sign-out or token expiration",
  },
  {
    key: "truehook_user",
    mechanism: "localStorage",
    category: "Strictly Necessary",
    purpose:
      "Caches non-sensitive account profile metadata (such as display name and email) to render your signed-in workspace.",
    retention: "Until sign-out",
  },
  {
    key: "truehook_selected_app",
    mechanism: "localStorage",
    category: "Functional",
    purpose:
      "Remembers the currently active webhook application object across reloads inside the Customer Dashboard.",
    retention: "Until sign-out or application switch",
  },
  {
    key: "truehook_selected_app_id",
    mechanism: "localStorage",
    category: "Functional",
    purpose:
      "Stores the UUID of the selected application so protected routes stay scoped to your chosen workspace.",
    retention: "Until sign-out or application switch",
  },
  {
    key: "truehook_theme",
    mechanism: "localStorage",
    category: "Preference",
    purpose:
      "Persists your selected light or dark display mode across TrueHook web, dashboard, and documentation apps.",
    retention: "Persistent until cleared in browser",
  },
];

export function CookiesContent() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <LegalNav />

      {/* Header */}
      <div className="mb-8">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px] mb-3"
        >
          COOKIE &amp; LOCAL STORAGE DISCLOSURE
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Cookie Policy
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-mono">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span>Last Updated &amp; Effective: December 22, 2026</span>
          <span>•</span>
          <span>Version 1.0</span>
          <span>•</span>
          <span className="text-primary font-semibold">
            No Advertising or Tracking Cookies
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-none space-y-10 text-sm text-muted-foreground leading-relaxed">
        {/* Highlight Box */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs text-foreground flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">
              Zero Third-Party Tracking Promise:
            </span>
            <p className="text-muted-foreground">
              TrueHook does <strong>not</strong> use advertising cookies,
              cross-site tracking pixels, browser fingerprinting, or third-party
              behavioral analytics cookies. We rely exclusively on strictly
              necessary and functional client-side storage required to operate
              authentication, workspace selection, and display preferences.
            </p>
          </div>
        </div>

        {/* Section 01 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">01.</span>
            What Are Cookies &amp; Local Storage?
          </h2>
          <p>
            Cookies are small text files placed on your device by websites you
            visit. Modern web applications also use browser storage mechanisms
            such as <code>localStorage</code> to retain essential session and
            interface state without transmitting that data on every static asset
            request.
          </p>
          <p>
            This Cookie Policy explains what browser storage technologies
            TrueHook Technologies (&quot;TrueHook&quot;, &quot;we&quot;,
            &quot;us&quot;) uses across our public website, developer
            documentation, and customer dashboard, and how you can control them.
          </p>
        </section>

        {/* Section 02 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">02.</span>
            Exact Browser Storage Keys We Use
          </h2>
          <p>
            The table below lists the client-side storage entries currently used
            by TrueHook applications:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-border">
              <thead>
                <tr className="bg-secondary2/50 text-foreground">
                  <th className="p-2.5 border border-border">Key Name</th>
                  <th className="p-2.5 border border-border">Mechanism</th>
                  <th className="p-2.5 border border-border">Category</th>
                  <th className="p-2.5 border border-border">Purpose</th>
                  <th className="p-2.5 border border-border">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {STORAGE_ENTRIES.map((entry) => (
                  <tr key={entry.key}>
                    <td className="p-2.5 font-mono font-semibold text-foreground border border-border whitespace-nowrap">
                      {entry.key}
                    </td>
                    <td className="p-2.5 font-mono border border-border whitespace-nowrap">
                      {entry.mechanism}
                    </td>
                    <td className="p-2.5 border border-border whitespace-nowrap">
                      {entry.category}
                    </td>
                    <td className="p-2.5 border border-border">
                      {entry.purpose}
                    </td>
                    <td className="p-2.5 border border-border whitespace-nowrap">
                      {entry.retention}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Note: Our public marketing website (
            <code>truehook.opnixlabs.com</code>) and developer documentation (
            <code>docs.truehook.opnixlabs.com</code>) only use the{" "}
            <code>truehook_theme</code> preference key unless you sign in to the
            Customer Dashboard.
          </p>
        </section>

        {/* Section 03 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">03.</span>
            Categories We Do Not Use
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Advertising &amp; Targeting Cookies:</strong> We do not
              display third-party ads or share identifiers with ad networks.
            </li>
            <li>
              <strong>Cross-Site Tracking Beacons:</strong> We do not track your
              browsing activity across external websites or sell behavioral
              profiles.
            </li>
            <li>
              <strong>AI Training Telemetry:</strong> Neither browser storage
              data nor webhook payloads are ever used to train AI or machine
              learning models.
            </li>
          </ul>
        </section>

        {/* Section 04 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">04.</span>
            Consent &amp; Legal Compliance
          </h2>
          <p>
            Because TrueHook relies solely on strictly necessary authentication
            state and user-initiated preferences (theme and selected
            application), these entries are exempt from intrusive marketing
            consent banners under the EU ePrivacy Directive, UK PECR, GDPR
            Article 6(1)(b)/(f), CCPA/CPRA, and India&apos;s DPDP Act, 2023.
          </p>
          <p>
            If we ever introduce optional analytics or non-essential cookies in
            the future, we will update this policy in advance and request your
            explicit opt-in consent before storing them.
          </p>
        </section>

        {/* Section 05 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">05.</span>
            How to Manage or Clear Stored Data
          </h2>
          <p>
            You can inspect, restrict, or delete TrueHook&apos;s browser storage
            at any time:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Sign Out:</strong> Signing out of the Customer Dashboard
              immediately removes <code>truehook_token</code>,{" "}
              <code>truehook_user</code>, <code>truehook_selected_app</code>,
              and <code>truehook_selected_app_id</code>.
            </li>
            <li>
              <strong>Browser Developer Tools:</strong> Open your browser&apos;s
              DevTools → Application / Storage → Local Storage to view or delete
              individual keys for TrueHook domains.
            </li>
            <li>
              <strong>Browser Privacy Settings:</strong> Most browsers allow you
              to block or automatically clear site data on exit. Note that
              blocking <code>localStorage</code> completely will prevent staying
              signed in to the Customer Dashboard.
            </li>
          </ul>
        </section>

        {/* Section 06 */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span className="font-mono text-primary text-sm">06.</span>
            Related Policies &amp; Contact
          </h2>
          <p>
            For broader details on how TrueHook handles personal information,
            data rights, and webhook delivery terms, please review our{" "}
            <a href="/privacy" className="text-primary hover:underline font-mono">
              Privacy Policy
            </a>
            ,{" "}
            <a href="/terms" className="text-primary hover:underline font-mono">
              Terms and Conditions
            </a>
            , and{" "}
            <a href="/refund" className="text-primary hover:underline font-mono">
              Refund Policy
            </a>
            .
          </p>
          <div className="rounded-xl border border-border bg-secondary2/30 p-4 font-mono text-xs space-y-1 text-foreground">
            <div className="flex items-center gap-2 text-primary font-semibold mb-1">
              <Cookie className="h-4 w-4" />
              <span>Privacy &amp; Storage Inquiries</span>
            </div>
            <p>
              Data Protection Office:{" "}
              <a
                href="mailto:privacy@truehook.dev"
                className="text-primary hover:underline"
              >
                privacy@truehook.dev
              </a>
            </p>
            <p>
              Legal Team:{" "}
              <a
                href="mailto:legal@truehook.dev"
                className="text-primary hover:underline"
              >
                legal@truehook.dev
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
