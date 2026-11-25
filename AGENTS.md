# TrueHook — Project Instructions

## 1. Project Overview

TrueHook is a developer-focused webhook infrastructure platform.

Its purpose is to allow applications to:

- Register webhook endpoints.
- Publish events.
- Deliver events to customer endpoints.
- Retry failed deliveries.
- Inspect delivery attempts and responses.
- Verify webhook signatures.
- Replay previous events.
- Monitor endpoint health and delivery statistics.

The product should prioritize reliability, security, observability, and developer experience.

Think of TrueHook as a simplified Svix-style webhook delivery platform.

## 2. Technology Stack

### Backend

- Go
- PostgreSQL
- NATS JetStream for asynchronous event processing
- Redis only when a concrete use case requires it

### Frontend Applications

- `apps/web`: Public website, landing pages, public documentation, and authentication flows (Next.js 16 App Router, React, TypeScript, Tailwind CSS).
- `apps/dashboard`: Customer portal for authenticated users (React 19 SPA with Vite, React Router, TanStack Query, TanStack Form, Zod, Zustand, TypeScript, and Tailwind CSS).
- `apps/admin`: Internal administration console exclusively for TrueHook company operators (React 19 SPA with Vite, React Router, TypeScript, and Tailwind CSS).

### Monorepo

- pnpm workspaces for JavaScript/TypeScript packages
- Go modules for Go services

Do not attempt to manage Go dependencies through pnpm.

Do not introduce additional infrastructure or dependencies without explaining why they are needed.

## 3. Architecture Principles

Use clear separation between:

1. API layer
2. Business logic
3. Data access
4. Event publishing
5. Event processing
6. Webhook delivery
7. Retry scheduling
8. Observability

Keep business logic independent of HTTP handlers and database implementation wherever practical.

Prefer explicit interfaces and dependency injection over unnecessary abstractions.

Avoid creating a distributed system more complicated than the current requirements.

## 4. Core Domain Concepts

Understand these concepts before changing related code:

- Organization: A customer account or workspace.
- Application: A logical source of events.
- Endpoint: A customer's registered webhook URL.
- Event: An event published by an application.
- Delivery: An attempt to deliver an event to an endpoint.
- Attempt: An individual HTTP request made during delivery.
- Signing Secret: A secret used to authenticate webhook payloads.

An event and a delivery are not the same thing.

One event may produce multiple deliveries because an application can have multiple endpoints.

One delivery may have multiple attempts because failed deliveries can be retried.

Preserve this distinction throughout the database schema and application logic.

## 5. Go Coding Standards

- Use idiomatic Go.
- Follow standard Go project conventions.
- Keep packages focused and avoid circular dependencies.
- Pass context.Context through operations involving I/O.
- Handle errors explicitly.
- Wrap errors with useful context.
- Never silently ignore errors.
- Avoid global mutable state.
- Use interfaces where they provide meaningful testability or decoupling.
- Use graceful shutdown for servers and workers.
- Avoid goroutine leaks.
- Use bounded concurrency.
- Respect context cancellation and deadlines.
- Do not create unnecessary abstractions.

Prefer small, testable functions.

## 6. Webhook Delivery Rules

Webhook delivery must be designed for at-least-once delivery.

Never promise exactly-once delivery.

A customer endpoint may receive the same event more than once.

Every event must have a stable, unique event ID.

Every delivery must have a stable delivery ID.

Use the same event ID and payload when retrying a delivery.

Do not generate a new event for every retry.

Record each HTTP attempt separately.

Store:

- HTTP status code
- Response body, subject to configured size limits
- Response headers, subject to safe filtering
- Request duration
- Attempt number
- Failure reason
- Timestamp

Do not let one failing endpoint block deliveries to unrelated endpoints.

## 7. Retry Policy

Implement retry behavior as an explicit policy.

- Use exponential backoff.
- Add jitter to prevent synchronized retries.
- Respect configured maximum attempts.
- Support endpoint-level retry configuration only when needed.
- Make retry scheduling durable.
- Do not rely exclusively on in-memory timers.
- Distinguish retryable failures from permanent failures.
- Handle worker crashes and duplicate queue messages safely.

Retry policy changes must include tests.

## 8. Security Requirements

Security is a first-class requirement.

- Sign webhook payloads using HMAC-SHA256.
- Include a timestamp in signed requests.
- Document the exact signature format.
- Use constant-time signature comparison.
- Never log signing secrets.
- Never expose secret values in API responses.
- Validate endpoint URLs.
- Protect against SSRF.
- Block loopback, private, link-local, and cloud metadata destinations.
- Revalidate DNS resolutions and the actual connection destination.
- Restrict redirects or validate every redirect destination.
- Apply request and response size limits.
- Apply timeouts to outgoing HTTP requests.
- Authenticate API requests.
- Enforce organization-level authorization.
- Never trust organization IDs supplied by the client without checking ownership.

Do not weaken security to make implementation easier.

## 9. Database Rules

- Use explicit database migrations.
- Never silently modify production schema.
- Add appropriate indexes for frequently queried fields.
- Use transactions when multiple database changes must succeed together.
- Define foreign keys and deletion behavior deliberately.
- Store timestamps consistently in UTC.
- Use pagination for potentially large result sets.
- Avoid N+1 queries.
- Design indexes around actual query patterns.

Before changing a schema, explain the migration impact.

## 10. API Design

- Use consistent resource naming.
- Validate all incoming input.
- Return consistent error responses.
- Use appropriate HTTP status codes.
- Paginate list endpoints.
- Document public API behavior.
- Keep internal APIs separate from customer-facing APIs where necessary.
- Make event publishing and delivery operations observable.

Do not expose internal database models directly as public API responses.

## 11. Frontend Rules

Applies to all frontend applications (`apps/web`, `apps/dashboard`, `apps/admin`):

- **Application Roles**:
  - `apps/web`: Public marketing, landing pages, and authentication entry points (`signin`, `signup`).
  - `apps/dashboard`: Authenticated customer workspace for managing webhooks, viewing delivery history, and inspecting payloads.
  - `apps/admin`: Internal company console exclusively for TrueHook operators to update frontend settings, manage tenants, and inspect system health.
- Use TypeScript strict mode with explicit interfaces for all component props.
- Keep the code modular across all frontend apps:
  - **Framework Architecture Separation**:
    - **Next.js Apps (`apps/web`)**: Follows `nextjs-system-architecture`. Thin route page shells live in `src/app/**/page.tsx`, composing feature domain modules in `src/modules/<feature>/`.
    - **React SPA Apps (`apps/dashboard`, `apps/admin`)**: Follows `react-system-architecture`. Routes live in `src/app/router/routes/<RouteName>/` with thin orchestrators (`index.tsx`), co-located presentation components in `src/app/router/routes/<RouteName>/components/`, and route-specific hooks in `src/app/router/routes/<RouteName>/hooks/`. **Never use a `src/modules/` folder in React SPAs.**
      - **Shared Component Hierarchy (75–100% Similarity Rule)**:
        - When components match 75%–100% across **two or three (2–3) router folders**, move them to route-level shared: `src/app/router/shared/<Domain>/` (e.g. `src/app/router/shared/Auth/AuthFooter.tsx`, `src/app/router/shared/Dialogs/DeleteConfirmDialog.tsx`).
        - When components match 75%–100% across **more than three (> 3) router folders**, move them to global common components: `src/components/common/` (e.g. `src/components/common/PageHeader.tsx`, `src/components/common/TableSearchBar.tsx`, `src/components/common/TrueHookLogo.tsx`).
  - Primitive UI components live in `src/components/ui/` (or imported from `@truehook/ui`). These must be generic, reusable, accessible, and free of business logic.
  - Shared layout components live in `src/components/layout/` (e.g., Header, Sidebar, backgrounds).
  - Shared domain types live in `src/types/index.ts`.
  - Keep components small, focused, and single-purpose (aim for under 150 lines). Extract sub-components and custom hooks when complexity grows.
  - Separate data fetching and business logic from presentational rendering.
- Maintain the strict color scheme & theme modes:
  - **Theme Modes**:
    - `apps/web`: Public website in clean `#F3EEE3` cream mode with `#111111` typography and `#D9541E` accent.
    - `apps/dashboard`: **Clean light cream mode for everything** (overview, applications, endpoints, events, deliveries, metrics) using `#F3EEE3` surfaces and `#111111` text. **ONLY the customer `/signin` and `/signup` routes** are black/dark mode (`.dark`, `bg-[#111111]`, dark card, `BackgroundSVG`, `#F3EEE3` text).
    - `apps/admin`: Company console using `#111111`, `#F3EEE3`, and `#D9541E`.
  - Major scheme (dominates 90% of the UI surface):
    - `#F3EEE3` (Clean cream canvas, surface backgrounds, and light cards in light mode; text and borders in dark mode)
    - `#111111` (Obsidian canvas in dark mode; high-contrast text and borders in light mode)
  - Sole accent scheme (10% max):
    - `#D9541E` (Terracotta accent: primary and secondary actions, buttons, links, active navigation, focus rings, error badges, status highlights)
  - Never introduce extraneous colors or create multi-colored, noisy interfaces.
  - **MANDATORY**: Always use custom semantic color utility classes from `globals.css` `:root` (e.g. `bg-background`, `text-foreground`, `border-border`, `bg-canvas`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-destructive`, `ring-ring`). NEVER use default Tailwind color scales (`gray-*`, `slate-*`, `zinc-*`, `neutral-*`, `stone-*`, `blue-*`, `red-*`, `emerald-*`, etc.) or arbitrary hardcoded hex classes.
- **State Management & Form Handling Architecture (MANDATORY)**:
  - **Server Data & API Calls**: Strictly use **TanStack Query** (`@tanstack/react-query`) for all remote asynchronous data fetching, caching, mutation, polling, optimistic updates, and cache invalidation. Never store API responses or remote server data in client state stores or React state.
  - **Form Management & Input Validation**: Strictly use **TanStack Form** (`@tanstack/react-form`) combined with **Zod** (`zod`) for all form schemas, field validations, submission lifecycles, and error states. Avoid manual `useState` chains or ad-hoc validation for multi-field forms.
  - **Table Filters, Search, and Tabs**: Strictly use **`react-router-dom`** URL search parameters (`useSearchParams`) for all pagination, search queries, filter states, and active tab indices. Views must remain bookmarkable, shareable, and refresh-safe.
  - **Global Client UI State**: Strictly use **Zustand** (`zustand`) for cross-component ephemeral UI state (e.g. global modals, side drawers, command palettes, sound toggles, and sidebar open/collapse state). Reserve React Context exclusively for static root-level session/theme boundaries.
- **Button & Component Interaction Rules (MANDATORY)**:
  - **Button Hover Color Inversion**: All buttons must have their foreground text `color` and `background-color` switch on hover (`onHover`), swapping background and text colors, unless an explicit new style or class is provided to override it.
  - **Button Hover Scale**: On hover, all buttons and interactive controls must scale **0.05 times larger** (`scale(1.05)` / `hover:scale-105`), with smooth transition timing (`transition-all duration-150` or `duration-200`) and active press scale feedback (`active:scale-[0.98]`).
  - **Close / "X" Button Standard**: All close and "X" buttons across all apps must be used from `packages/ui` (`@truehook/ui/components/ui/x-button` / `XButton`). Never build custom or ad-hoc `<button><X /></button>` implementations.
  - **Select Dropdown Standard**: All select and dropdown components across all apps must be used from `packages/ui` (`@truehook/ui/components/ui/select` or `native-select`). Never use raw unstyled `<select>` elements or ad-hoc select implementations.
- Keep things minimal:
  - Prioritize clean typography, purposeful contrast, generous whitespace, and crisp borders.
  - Avoid unnecessary decorative clutter, heavy shadows, flashy gradients, or gratuitous animations.
  - Use subtle, snappy micro-interactions (e.g., quick color transitions on hover/focus).
- Update documentation on every change:
  - Any addition, update, or refactor of a page or component must be reflected immediately in `docs/frontend/`.
  - Maintain an accurate catalog of reusable UI components and page routes.
- AI agents must follow the `frontend-design` / `frontend-components` skill when creating or modifying pages and components.
- Do not expose API secrets or signing secrets in the browser.
- Make dashboard data consistent with backend API contracts.
- Ensure responsive layouts and accessible controls.

The dashboard should prioritize developer usability and clear delivery diagnostics.

## 12. Testing Requirements

Add tests for meaningful behavior changes.

Backend:

- Unit tests for business logic.
- Integration tests for database operations.
- Tests for queue publishing and consumption.
- Tests for retries and duplicate messages.
- Tests for signature generation and verification.
- Tests for endpoint validation and SSRF protections.

Frontend:

- Tests for important user interactions.
- Tests for API error states.
- Tests for delivery history and endpoint management.

Test failure cases, not only successful cases.

Never claim a test passed unless it was actually executed.

## 13. Working Agreement

Before implementing a significant feature:

1. Inspect the existing codebase.
2. Read relevant documentation and existing patterns.
3. Identify affected modules.
4. Explain the proposed implementation.
5. Identify security and reliability implications.
6. Implement incrementally.
7. Add or update tests.
8. Run relevant checks.
9. Update documentation for every change.

Do not rewrite working code unnecessarily.

Do not invent existing functions, database tables, environment variables, or API routes.

Do not modify unrelated files.

If a requirement is ambiguous, state your assumption or ask a focused question.

## 14. Documentation

Update docs on every change.

Document:

- Public API endpoints.
- Event payload formats.
- Webhook signature formats.
- Retry behavior.
- Environment variables.
- Local development setup.
- Database migrations.
- Frontend architecture, pages, and modular components.
- Design system tokens, color palette rules, and UI primitives.
- Important architectural decisions.

Keep documentation synchronized with implementation.

## 15. Definition of Done

A feature is not complete merely because the code compiles.

Before declaring work complete:

- Verify expected behavior.
- Run relevant tests.
- Check error handling.
- Check authorization.
- Check security implications.
- Check logging and observability.
- Update documentation on every change (mandatory).
- Report what was changed and what was not verified.
