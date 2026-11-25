# TrueHook Customer Dashboard (`apps/dashboard`)

The customer-facing authenticated portal for developers and teams using TrueHook.

---

## 1. Applicable Skills

- **`frontend-components`** (`.agents/skills/frontend-components/SKILL.md`): Modular component layers, generic atomic UI primitives, feature module scoping, typed props interfaces.
- **`frontend-design`** (`.agents/skills/frontend-design/SKILL.md`): Utilitarian developer-focused UX, strict 5-color palette, high-contrast tables and attempt logs, subtle snappy micro-interactions.
- **`api-design`** (`.agents/skills/api-design/SKILL.md`): Aligning frontend data models and queries with backend REST contracts.
- **`webhook-delivery`** (`.agents/skills/webhook-delivery/SKILL.md`): Accurately displaying delivery attempts, HTTP status codes, backoff timelines, event replays, and endpoint health states.
- **`security-review`** (`.agents/skills/security-review/SKILL.md`): Never exposing full signing secrets after creation, sanitizing payloads, enforcing workspace/organization scoping.
- **`testing`** (`.agents/skills/testing/SKILL.md`): User interactions, delivery filtering, manual replay triggering, API error states.

---

## 2. Core Domain & Customer Workflows

- **Applications**: Managing logical sources of events.
- **Endpoints**: Registering customer destination webhook URLs, configuring subscriptions, secret rotation, disabling failed endpoints.
- **Events & Payloads**: Inspecting published events, payload content, event timestamps, and delivery fanout.
- **Deliveries & Attempts**: Real-time attempt inspection, HTTP response codes, response headers (sanitized), attempt duration, failure reasons, and manual re-triggering.
- **Endpoint Health & Metrics**: Delivery success rates, latency histograms, backoff retry indicators.

---

## 3. State Management & Form Standards (MANDATORY)

- **Server Data & API Calls**: **TanStack Query** (`@tanstack/react-query`) is the exclusive source of truth for remote server data (endpoints, deliveries, attempts, events, stats). Never copy API responses into client stores.
- **Form Management & Input Validation**: **TanStack Form** (`@tanstack/react-form`) + **Zod** (`zod`) for all forms (endpoint registration, event publishing, secret rotation, settings). Validate schema with Zod, bind fields via TanStack Form, and execute mutations through TanStack Query.
- **Table Filters, Search, & Tabs**: **React Router** (`react-router-dom` `useSearchParams`). Every table filter, search bar, active tab, and pagination index must reflect in the URL for bookmarking and team link sharing.
- **Global UI State**: **Zustand** (`zustand`). Use lightweight stores (`src/lib/store/`) for global ephemeral state: slide-over drawers, global modal triggers, active selected entities across views, sidebar collapse, and sound effect preferences.

---

## 4. Directory Layout & Architecture (`react-system-architecture`)

```
apps/dashboard/src/
├── app/
│   ├── providers/            # AuthProvider, ApplicationContext
│   └── router/               # Central router setup
│       ├── routes.tsx        # Route definitions & guards (ProtectedRoute, PublicRoute)
│       ├── shared/           # Components matching 75-100% between 2-3 routes (e.g. Auth/AuthFooter, Dialogs/DeleteConfirmDialog)
│       └── routes/           # Co-located feature routes
│           └── <RouteName>/  # (Dashboard, Endpoints, Events, Deliveries, Settings, etc.)
│               ├── index.tsx # Thin orchestrator
│               ├── components/ # Route-scoped presentation & forms
│               └── hooks/    # Route-specific TanStack Query hooks & mutations
├── components/
│   ├── ui/                   # Reusable atomic UI primitives
│   ├── common/               # Shared widgets matching 75-100% across >3 routes (e.g., TrueHookLogo, PageHeader, TableSearchBar)
│   ├── layout/               # Shell components (Header, Sidebar, Shell)
│   └── providers/            # QueryProvider
├── lib/                      # API client, session management, utility helpers
│   └── store/                # Zustand stores (UI, drawer, modal state)
└── types/                    # Shared domain TypeScript contracts
```

### Component Sharing Rules (75–100% Similarity Rule)

- **2–3 Routes**: If components match 75%–100% between two or three router folders, place them in `src/app/router/shared/<Domain>/`.
- **>3 Routes**: If components match 75%–100% across more than three router folders, place them in `src/components/common/`.

---

## 5. Design & Delivery Presentation Rules

- **Theme Modes (Cream/Light Mode Default, Dark Auth Only)**:
  - **Light Mode Default**: Customer workspace uses `#F3EEE3` surfaces and `#111111` typography.
  - **Dark Auth Only**: Customer `/signin` and `/signup` routes use `.dark`, `bg-[#111111]`, and dark cards.
- **Strict 5-Color System**: Major scheme (`#F3EEE3`, `#111111`) with `#D9541E` terracotta accent.
- **Delivery Truthfulness**: Webhook delivery is at-least-once. Clearly show attempt counts, timestamps in UTC, and distinguish between a failed attempt and a permanently failed delivery.
- **Documentation**: Update `docs/frontend/` on every change.
