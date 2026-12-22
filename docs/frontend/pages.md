# Frontend Pages & Routes Catalog

This document tracks all Next.js App Router route shells across TrueHook frontend applications.

---

## 1. Public Marketing & Auth (`apps/web`)

| Route Path | File Path | Audience | Modules & Primitives Composed |
| :--- | :--- | :--- | :--- |
| `layout` | `apps/web/src/app/layout.tsx` | All Visitors | Global root layout composing dynamic `Header` matching body background in both themes, integrated `ThemeToggle`, `ThemeProvider`, `ThemeScript`, global `Footer`, toast system, and sound effects |
| `/` | `apps/web/src/app/page.tsx` | Public | Comprehensive developer-first marketing landing page composing `HomeContent`: `HeroSection` (eyebrow pill, polymorphic `Heading`/`SubPara`, primary/secondary CTAs with scale-105 & color inversion, cURL bar, `DeliveryVisualizer` live telemetry inspector), `ComplicationsComparison` (side-by-side analysis of in-house retry/queue/SSRF/support issues vs TrueHook solutions), `HowItWorksSection` (3-step workflow with interactive multi-language code tabs for cURL, Go, TypeScript, and Python), `FeaturesSection` (8 enterprise capability cards: at-least-once, jitter backoff, SSRF shield, HMAC, attempt telemetry, instant replay, per-endpoint isolation, self-serve portal), `InteractiveDemoSection` (live simulated dispatch sandbox with payload latency and replay triggers), `ArchitectureSection` (Go, NATS JetStream, PostgreSQL benchmarks and tech pillars), `PricingSection` (Developer, Pro, Enterprise tiers), and `CtaSection` (high-impact signup trigger with guarantee highlights) |
| `/about` | `apps/web/src/app/about/page.tsx` | Public / Developers | `AboutContent` detailing TrueHook's origin, zero-drop mission, 6 architectural pillars (at-least-once delivery, jitter backoff, HMAC-SHA256, SSRF shield, telemetry, and Go/Postgres/NATS stack), and core engineering principles |
| `/contact` | `apps/web/src/app/contact/page.tsx` | Public / Developers | `ContactSection` featuring direct channel cards with response SLAs (Technical Support, Security & Vulnerability, Enterprise & Billing), interactive message inquiry form with inline confirmation, and quick FAQ guidance |
| `/terms` | `apps/web/src/app/terms/page.tsx` | Public / Customers | `TermsContent` and `LegalNav` (v2.0) covering acceptance, native secure authentication, delivery semantics (at-least-once notice), endpoint idempotency, Acceptable Use Policy (AUP & SSRF prohibition), REST API data retrieval & fetching rights, account deletion & cascade erasure within 30 days, Indian DPDP Act 2023 statutory Grievance Redressal Officer, and international dispute terms |
| `/privacy` | `apps/web/src/app/privacy/page.tsx` | Public / Customers | `PrivacyContent` and `LegalNav` (v2.0) establishing zero payload monetization & zero AI training guarantee, comprehensive data collection categories, Section 11-14 Indian DPDP Act 2023 compliance with designated statutory Grievance Redressal Officer, GDPR (Arts. 15-22) / CCPA disclosures, REST API data fetching & machine-readable JSON portability, and cascade account deletion workflows |
| `/cookies` | `apps/web/src/app/cookies/page.tsx` | Public / Customers | `CookiesContent` and `LegalNav` (v1.0) disclosing exact strictly necessary and functional `localStorage` keys (`truehook_token`, `truehook_user`, `truehook_selected_app`, `truehook_selected_app_id`, `truehook_theme`), zero ad/tracking cookie commitment, legal compliance (ePrivacy, PECR, GDPR, CCPA, DPDP), and browser management instructions |
| `/refund` | `apps/web/src/app/refund/page.tsx` | Public / Customers | `RefundContent` and `LegalNav` (v2.0) detailing transparent developer billing, unconditional 14-day 100% money-back guarantee, tiered monthly SLA downtime credits (<99.95%), subscription cancellation without lock-ins, Indian Consumer Protection (E-Commerce) Rules 2020 & RBI e-mandate compliance, EU statutory withdrawal compliance, and direct payment reversal SLAs |
| `/sitemap.xml` | `apps/web/src/app/sitemap.ts` | Search Crawlers | Dynamic Next.js MetadataRoute sitemap listing all public marketing & legal routes (`/`, `/about`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/refund`) |
| `/robots.txt` | `apps/web/src/app/robots.ts` | Search Crawlers | Dynamic Next.js MetadataRoute robots configuration allowing `/` (disallowing `/api/`), referencing `sitemap.xml` and canonical host |
| `/manifest.webmanifest` | `apps/web/src/app/manifest.ts` | Browsers / PWAs | Web app manifest with TrueHook name, theme color (`#d9541e`), background color (`#f3eee3`), and icon references |
| `/opengraph-image` | `apps/web/src/app/opengraph-image.tsx` | Social Platforms | Generated 1200×630 OpenGraph/Twitter preview image via `next/og` `ImageResponse` |
| `/llms.txt` | `apps/web/public/llms.txt` | AI Crawlers / LLMs | Structured Markdown index of TrueHook pages, developer docs, dashboard, legal policies, and contact channels |
| `/signin` | `apps/web/src/app/signin/page.tsx` | Public / Users | `SignInForm`, `BackgroundSVG` |
| `/signup` | `apps/web/src/app/signup/page.tsx` | Public / Users | `SignUpForm`, `BackgroundSVG` |
| `[404]` | `apps/web/src/app/not-found.tsx` | Any unmatched route | `NotFound` (from `@/components/ui/not-found`, light theme) |

---

## 2. Customer Dashboard (`apps/dashboard` - React 19 SPA)

> [!NOTE]
> All customer dashboard routes follow TrueHook's modular SPA architecture:
> - Every route in `src/app/router/routes/<RouteName>/` contains its own dedicated `constant.ts` for static configuration, table definitions, and data mappings.
> - High-level manager orchestrators compose small, focused sub-components (aiming under 150 lines) co-located in `src/app/router/routes/<RouteName>/components/`.
> - Typography primitives (`Heading`, `SubHeading`, and `SubPara`) are used exclusively to guarantee design token color mapping (`text-foreground`, `text-muted-foreground`, `text-primary`, `text-destructive`).

| Route Path | File Path | Audience | Constants & Components Composed |
| :--- | :--- | :--- | :--- |
| `/` | `apps/dashboard/src/app/router/routes/SelectApplication/` | Authenticated Customers | `constant.ts` (`formatCreatedDate`, `MONTH_NAMES`), `ApplicationSelector` (orchestrator), `ApplicationSelectDropdown`, `ApplicationDetailsCard`, `CreateApplicationModal`, `EditApplicationModal`, `DeleteApplicationDialog`, `DashboardHeader`, `BottomWaves` |
| `/signin` | `apps/dashboard/src/app/router/routes/SignIn/` | Unauthenticated Customers | `constant.ts` (`SIGN_IN_CONSTANTS`), `SignInForm`, `AuthFooter`, `TrueHookLogo`, `BackgroundSVG` |
| `/signup` | `apps/dashboard/src/app/router/routes/SignUp/` | Unauthenticated Customers | `constant.ts` (`SIGN_UP_CONSTANTS`), `SignUpForm`, `AuthFooter`, `TrueHookLogo`, `BackgroundSVG` |
| `/dashboard` | `apps/dashboard/src/app/router/routes/Dashboard/` | Authenticated Customers | `constant.ts` (`DASHBOARD_CONSTANTS`, `METRIC_ICONS`), `DashboardOverview` (orchestrator), `DashboardWelcome`, `DashboardMetrics`, `DashboardCharts` (volume timeline AreaChart & HTTP status BarChart with 24h/7d/30d filters), `DashboardQuickStart` wrapped in `ProtectedLayoutShell` |
| `/endpoints` | `apps/dashboard/src/app/router/routes/Endpoints/` | Authenticated Customers | `constant.ts` (`ENDPOINT_COLUMNS`, `formatEndpointDate`, `maskSigningSecret`), `EndpointsManager` (orchestrator), `EndpointMetricCards`, `EndpointsTable`, `EndpointsEmptyState`, `CreateEndpointModal`, `EditEndpointModal`, `DeleteEndpointDialog`, `EventTypeMultiSelect` |
| `/events` | `apps/dashboard/src/app/router/routes/Events/` | Authenticated Customers | `constant.ts` (`EVENT_TABLE_COLUMNS`, `formatEventDate`, `getEventRelativeTime`), `EventsManager` (orchestrator), `EventMetricCards`, `EventsTable`, `EventsEmptyState`, `EventDetailModal`, `PublishEventModal` |
| `/deliveries` | `apps/dashboard/src/app/router/routes/Deliveries/` | Authenticated Customers | `constant.ts` (`DELIVERY_COLUMNS`, `formatDeliveryDate`, `getDeliveryRelativeTime`), `DeliveriesManager` (orchestrator), `DeliveryMetricCards`, `DeliveriesTable`, `DeliveriesEmptyState`, `DeliveryDetailModal` |
| `/event-type` | `apps/dashboard/src/app/router/routes/EventTypes/` | Authenticated Customers | `constant.ts` (`EVENT_TYPE_COLUMNS`, `formatEventTypeDate`), `EventTypesManager` (orchestrator), `EventTypeMetricCards`, `EventTypesTable`, `EventTypesEmptyState`, `CreateEventTypeModal`, `EditEventTypeModal`, `DeleteEventTypeDialog` |
| `/settings` | `apps/dashboard/src/app/router/routes/Settings/` | Authenticated Customers | `constant.ts` (`DEFAULT_SETTINGS`, `SECURITY_FEATURES`), `SettingsManager` (orchestrator), `WorkspaceSettingsCard`, `DeliveryPolicyCard`, `AlertRulesCard` |
| `/my-account` | `apps/dashboard/src/app/router/routes/MyAccount/` | Authenticated Customers | `constant.ts` (`SECURITY_REQUIREMENTS`, `formatAccountDate`), `MyAccountManager` (orchestrator), `AccountOverviewCard`, `AccountProfileForm`, `AccountSecurityCard` |
| `/help` | `apps/dashboard/src/app/router/routes/Help/` | Authenticated Customers | `constant.ts` (`FAQ_ITEMS`, `RESOURCE_CARDS`, `TICKET_CATEGORIES`), `HelpSupportManager` (orchestrator), `HelpResourceCards`, `HelpFaqSection`, `HelpContactForm` |
| `/developer-api` | `apps/dashboard/src/app/router/routes/DeveloperAPI/` | Authenticated Customers | `useApiKeys` (TanStack Query hooks), `DeveloperAPIManager` (orchestrator for server-generated API key creation, reveal/copy/regenerate/revoke, quickstart snippets), `DeleteConfirmDialog` |

---

## 3. Operator Administration Console (`apps/admin` - React 19 SPA)

> [!NOTE]
> All operator admin console routes follow TrueHook's modular SPA architecture:
> - Every route in `src/app/router/routes/<RouteName>/` contains its own dedicated `constant.ts`.
> - Every view displays global fleet data across all users and applications, with per-table `TableAppUserFilters` dropdowns for filtering by application and user.
> - High-level manager orchestrators compose small, focused sub-components co-located in `src/app/router/routes/<RouteName>/components/`.

| Route Path | File Path | Audience | Constants & Components Composed |
| :--- | :--- | :--- | :--- |
| `/signin` | `apps/admin/src/app/router/routes/SignIn/` | Internal Operators | `constant.ts` (`SIGN_IN_CONSTANTS`), `AdminSignInForm`, `SocialButtons`, `TrueHookLogo`, `BackgroundSVG`, `ThemeToggle` |
| `/overview` | `apps/admin/src/app/router/routes/Overview/` | Internal Operators | `constant.ts` (`OVERVIEW_CONSTANTS`, `formatTenantDate`), `OverviewManager` (orchestrator), `OverviewTelemetryCards`, `OverviewTenantsTable` wrapped in `ProtectedLayoutShell` |
| `/dashboard` | `apps/admin/src/app/router/routes/Dashboard/` | Internal Operators | `constant.ts` (`DASHBOARD_CONSTANTS`, `formatDashboardDate`), `DashboardManager` (orchestrator), `DashboardTelemetryCards`, `DashboardTelemetryCharts` (fleet throughput AreaChart & delivery state BarChart with 24h/7d/30d filters), `DashboardRecentDeliveries`, `DashboardRecentEvents` wrapped in `ProtectedLayoutShell` |
| `/applications` | `apps/admin/src/app/router/routes/Applications/` | Internal Operators | `constant.ts` (`APPLICATIONS_CONSTANTS`, `formatApplicationDate`), `ApplicationsManager` (orchestrator), `ApplicationsMetricCards`, `ApplicationsTable` wrapped in `ProtectedLayoutShell` |
| `/endpoints` | `apps/admin/src/app/router/routes/Endpoints/` | Internal Operators | `constant.ts` (`ENDPOINTS_CONSTANTS`, `formatEndpointDate`), `EndpointsManager` (orchestrator), `EndpointsMetricCards`, `EndpointsTable` wrapped in `ProtectedLayoutShell` |
| `/events` | `apps/admin/src/app/router/routes/Events/` | Internal Operators | `constant.ts` (`EVENTS_CONSTANTS`, `formatEventDate`), `EventsManager` (orchestrator), `EventsMetricCards`, `EventsTable`, `EventDetailModal` wrapped in `ProtectedLayoutShell` |
| `/deliveries` | `apps/admin/src/app/router/routes/Deliveries/` | Internal Operators | `constant.ts` (`DELIVERIES_CONSTANTS`, `formatDeliveryDate`), `DeliveriesManager` (orchestrator), `DeliveryMetricCards`, `DeliveriesTable`, `DeliveryDetailModal` wrapped in `ProtectedLayoutShell` |
| `/event-types` | `apps/admin/src/app/router/routes/EventTypes/` | Internal Operators | `constant.ts` (`EVENT_TYPES_CONSTANTS`, `formatEventTypeDate`), `EventTypesManager` (orchestrator), `EventTypesTable` wrapped in `ProtectedLayoutShell` |
| `[404]` | `apps/admin/src/components/ui/not-found.tsx` | Any unmatched route | `NotFound` (from `@/components/ui/not-found`) |

---

## 4. Developer Documentation (`apps/docs` - React 19 SPA)

| Route Path | File Path | Audience | Components Composed |
| :--- | :--- | :--- | :--- |
| `/` | `apps/docs/src/app/router/routes/Guide/` | Public / Developers | `DocsShell` (with `ThemeToggle`), `GuideRoute`, `CodeBlock` — Overview & Quickstart |
| `/guides/:slug` | `apps/docs/src/app/router/routes/Guide/` | Public / Developers | `DocsShell` (with `ThemeToggle`), `GuideRoute`, `CodeBlock` — Covers API key authentication, applications, endpoints, events, signature verification, retry policies, delivery attempts/logs, idempotency, rate limits, and error codes |
| `/reference` | `apps/docs/src/app/router/routes/Reference/` | Public / Developers | `DocsShell` (with `ThemeToggle`), `ReferenceRoute` — Interactive Scalar OpenAPI 3.1 API Reference (`@scalar/api-reference-react`) backed by Huma-generated `openapi.json` |

---

## 5. SEO, Crawler & AI Index Files Across `apps/*`

| App | `sitemap.xml` | `robots.txt` | `llms.txt` | Metadata & Manifest |
| :--- | :--- | :--- | :--- | :--- |
| **`apps/web`** (`https://truehook.opnixlabs.com`) | `src/app/sitemap.ts` (7 public routes) | `src/app/robots.ts` (`Allow: /`, `Disallow: /api/`) | `public/llms.txt` | `metadataBase`, canonicals, OpenGraph + `opengraph-image.tsx`, Twitter cards, JSON-LD (`Organization`, `WebSite`, `SoftwareApplication`), `manifest.ts` |
| **`apps/docs`** (`https://docs.truehook.opnixlabs.com`) | `public/sitemap.xml` (12 guide & reference routes) | `public/robots.txt` (`Allow: /`) | `public/llms.txt` | Meta description, canonical, OpenGraph, Twitter, `site.webmanifest`, per-route `document.title`/description/canonical updates, `vercel.json` SPA rewrites |
| **`apps/dashboard`** (`https://dashboard.truehook.opnixlabs.com`) | `public/sitemap.xml` (public `/signin` & `/signup` only) | `public/robots.txt` (`Allow: /signin`, `/signup`; `Disallow` protected routes) | `public/llms.txt` | Meta description, OpenGraph, Twitter, `site.webmanifest`; `AuthFooter` linked to legal pages |
| **`apps/admin`** (`https://admin-truehook.opnixlabs.in`) | `public/sitemap.xml` (intentionally empty) | `public/robots.txt` (`Disallow: /`) | `public/llms.txt` (private notice) | `noindex, nofollow, noarchive, nosnippet` meta tags + `X-Robots-Tag` header in `vercel.json` |
