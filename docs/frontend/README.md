# TrueHook Frontend Architecture

## 1. Multi-App Architecture

TrueHook organizes frontend concerns into three dedicated applications located in `apps/`:

| Application | Directory | Stack | Intended Audience | Core Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **Web** | `apps/web` | Next.js 16 (App Router) | Public Visitors | Marketing landing pages, product features, and public documentation. |
| **Dashboard** | `apps/dashboard` | React 19 SPA (Vite + React Router) | Logged-in Customers | Customer portal authentication (`/signin`, `/signup`) and webhook management: applications, endpoints, event payload streams, delivery attempts, manual retries, and API metrics. |
| **Admin** | `apps/admin` | React 19 SPA (Vite + React Router) | Internal TrueHook Team | Back-office operations strictly for company operators: operator authentication (`/signin`), platform configuration, frontend content/flag updates, cross-tenant management, and system metrics. |

---

## 2. Core Architectural Pillars

All three frontend applications strictly uphold four design pillars:

1. **Strict Modularity**:
   - `src/component/ui/`: Atomic, reusable, generic UI primitives (Button, Input, Card, Badge, Modal) with zero business logic.
   - `src/modules/<feature>/`: Domain-scoped feature modules (auth, endpoints, events, deliveries, admin-controls) encapsulating components, hooks, and types.
   - `src/component/`: Shared layout structures (Navbar, Sidebar, Backgrounds).
   - `src/app/**/page.tsx`: Thin Next.js App Router route orchestrators (<80 lines) that assemble modules.
2. **Minimalist Aesthetic**:
   - Utilitarian, developer-focused, uncluttered aesthetics.
   - Generous whitespace, precise typography, crisp borders, and subtle micro-transitions.
   - Avoid decorative gimmicks, noisy gradients, or heavy drop shadows.
3. **Strict 5-Color System**:
   - `#141412` (Obsidian Canvas) & `#f2f2e8` (Parchment Cream): Dominant major scheme (**85–90%** visual weight).
   - `#124060` (Nautical Blue), `#ea5c47` (Coral Red), and `#c39f59` (Warm Brass): Reserved for slight, deliberate accent usage (**10–15% max**).
4. **Mandatory Documentation on Every Change**:
   - Every page, component, or architectural change must be documented in `docs/frontend/` immediately.

---

## 3. Directory Blueprint (Per-App)

### A. React SPAs (`apps/dashboard`, `apps/admin`)
Follows `react-system-architecture` with co-located routes and zero `modules/` folder:
```
apps/<app-name>/src/
├── main.tsx                  # React 19 DOM entry point
├── App.tsx                   # Top-level shell: Providers + BrowserRouter + AppRouter
├── index.css                 # Global Tailwind CSS v4 variables
├── app/
│   ├── providers/            # AuthProvider, ApplicationContext, QueryProvider
│   └── router/               # React Router configuration
│       ├── routes.tsx        # Route definitions, guards (ProtectedRoute, PublicRoute)
│       └── routes/           # Co-located feature routes
│           └── <RouteName>/  # (e.g., Dashboard, Applications, Endpoints, SignIn)
│               ├── index.tsx # Thin page shell
│               ├── components/ # Sub-components exclusive to this route
│               └── hooks/    # Route-specific state & query hooks
├── components/
│   ├── ui/                   # Reusable atomic UI primitives
│   ├── common/               # Shared domain widgets (e.g. TrueHookLogo)
│   └── layout/               # Layout frames (Header, Sidebar, ProtectedLayoutShell)
├── types/                    # Shared domain TypeScript contracts
└── lib/                      # Client API, session storage, and utils
```

### B. Next.js App Router (`apps/web`)
Follows `nextjs-system-architecture`:
```
apps/web/src/
├── app/                      # Next.js App Router (thin route composition only)
│   ├── layout.tsx            # Root layout and font variables
│   ├── globals.css           # Global Tailwind CSS v4 theme variables
│   └── (routes)/page.tsx     # Thin page shell composing domain modules
├── component/                # Shared layout, background, and UI primitives
└── modules/                  # Feature domain modules (home, about, contact)
```

---

## 4. Shared Packages (`packages/`)

- **`@truehook/ui`** (`packages/ui`): Shared component primitives (`Button`, `XButton`, `Select`, `Input`, `Card`, `Badge`, `Modal`, etc.) ensuring universal compliance with interaction rules (hover color inversion, 1.05x hover scale, unified close/X button).
- **`@truehook/tsconfig`** (`packages/tsconfig`): Shared TypeScript configurations:
  - `base.json`: Common strict compiler flags, module resolution, and bundler targets.
  - `nextjs.json`: Next.js 16 App Router configuration (`apps/web`).
  - `react.json`: React 19 + Vite SPA configuration (`apps/dashboard`, `apps/admin`).

---

## 5. Documentation & Architecture Rules Index

- [Vercel Deployment Guide](file:///Users/shivamgupta/Code/TrueHook/docs/frontend/vercel-deployment.md)
- [Design System & Color Tokens](file:///Users/shivamgupta/Code/TrueHook/docs/frontend/design-system.md)
- [Component & Module Guidelines](file:///T:/Personal%20(Working)/TrueHook/docs/frontend/components.md)
- [Pages & Routes Catalog](file:///T:/Personal%20(Working)/TrueHook/docs/frontend/pages.md)
- [Next.js System Architecture Rule](file:///T:/Personal%20(Working)/TrueHook/.agents/rules/nextjs-system-architecture.md)
- [React System Architecture Rule](file:///T:/Personal%20(Working)/TrueHook/.agents/rules/react-system-architecture.md)
- [UI Component & Button Interaction Rules](file:///T:/Personal%20(Working)/TrueHook/.agents/rules/useCustomComponent.md)

---

## 7. Frontend State Management & Form Handling Standard

Across TrueHook React SPAs (`apps/dashboard`, `apps/admin`), state and forms are cleanly segmented into 4 pillars:

1. **Server Data & API Calls → TanStack Query (`@tanstack/react-query`)**:
   - Manages all remote asynchronous data (applications, endpoints, event logs, delivery attempts, replays, metrics).
   - Handles background refetching, request deduping, mutations, optimistic updates, and cache invalidation.
   - API data is never copied into client stores or component state.

2. **Form Management & Input Validation → TanStack Form (`@tanstack/react-form`) + Zod (`zod`)**:
   - Manages all form state, field validation schemas, dirty states, and submission lifecycles.
   - Replaces uncontrolled or multi-variable manual `useState` chains with type-safe field bindings.

3. **Table Filters, Search Queries, & Tabs → React Router (`react-router-dom` `useSearchParams`)**:
   - Manages table search strings, status filter toggles, pagination offsets, and active tabs in the URL query string.
   - Guarantees views remain bookmarkable, shareable between team members, and refresh-safe.

4. **Global Ephemeral UI State → Zustand (`zustand`)**:
   - Manages cross-cutting client-side state in `src/lib/store/` (e.g. `useUIStore`).
   - Owns global modal triggers, slide-over drawers, command palettes, sidebar collapse toggles, and sound effect preferences without Context provider overhead.

---

## 8. Authentication Architecture (Native TrueHook)

TrueHook uses a lightweight, secure native authentication engine:

1. **Authentication Flows (`/api/v1/auth`)**:
   - `POST /api/v1/auth/signup`: Validates full name, email, and password (minimum 8 characters), hashes the password with `bcrypt`, and registers the user in PostgreSQL `users`.
   - `POST /api/v1/auth/signin`: Verifies email and password using constant-time hash verification via `bcrypt` and generates a signed 72-hour JWT token.

2. **Customer Dashboard Client (`apps/dashboard`)**:
   - Clean, lightweight client in [`src/app/providers/AuthProvider.tsx`](file:///T:/Personal%20(Working)/TrueHook/apps/dashboard/src/app/providers/AuthProvider.tsx) managing `truehook_token` and `truehook_user` in browser storage.
   - Authentication forms ([`SignInForm`](file:///T:/Personal%20(Working)/TrueHook/apps/dashboard/src/app/router/routes/SignIn/components/SignInForm.tsx) and [`SignUpForm`](file:///T:/Personal%20(Working)/TrueHook/apps/dashboard/src/app/router/routes/SignUp/components/SignUpForm.tsx)) provide fluid email/password access with reciprocal links, button hover color inversion, and `hover:scale-105 active:scale-[0.98]` scaling.
   - All external third-party dependencies (Clerk, Better Auth, Zitadel) are completely removed.

3. **Backend JWT Verification (`backend/api`)**:
   - Go backend validates incoming `Authorization: Bearer <token>` headers using `lib.ParseToken` (HMAC-SHA256).
   - Injects authenticated `user_id`, `email`, and `role` into standard Go `context.Context`.


When building or updating pages and components across any frontend application:
1. Follow the `frontend-components` skill ([`.agents/skills/frontend-components/SKILL.md`](file:///T:/Personal%20(Working)/TrueHook/.agents/skills/frontend-components/SKILL.md)).
2. Respect the role separation (`web` for public/auth, `dashboard` for logged-in users, `admin` for internal operations).
3. Adhere strictly to the 5-color palette ratios.
4. Ensure all props have explicit TypeScript interfaces.
5. Run formatting and linting: `pnpm --filter <app> format && pnpm --filter <app> lint`.
6. Update `docs/frontend/` documentation on every change.
