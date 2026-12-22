# Component & Module Guidelines

## 1. Component Modularity Layers

To ensure maintainability, testability, and clarity, components are strictly organized into three distinct tiers:

### Tier 1: Atomic UI Primitives (`src/components/ui/` in each app)
- **Scope**: Headless and presentational primitives (e.g. `Button`, `Input`, `Card`, `Badge`, `Separator`, `Dialog`, `Table`, `Select`, `Tooltip`, etc.).
- **Per-App Adapter Pattern**:
  - Base components reside in the shared `@truehook/ui` workspace package.
  - Each Next.js app (`apps/web`, `apps/dashboard`, `apps/admin`) maintains local adapters in `src/components/ui/<component>.tsx` re-exporting from `@truehook/ui/components/ui/<component>`.
  - All feature modules and route shells import exclusively from `@/components/ui/<component>`.
  - This decouples the apps and allows any application to override, wrap, or customize individual components independently without mutating the shared package or affecting sibling apps.
- **Rules**:
  - ZERO business logic or API calls.
  - Controlled purely through explicitly typed props.
  - Fully accessible (standard HTML elements, keyboard navigation, focus indicators).
  - Adhere strictly to the design token color system (`globals.css` `:root`).
  - **Button Hover Color Inversion**: Buttons must switch text `color` and `background-color` on `:hover` unless an explicit new style/class overrides it. Do not add, expand, or brighten borders on hover.
  - **Button Hover Scale**: Buttons must scale **0.02 times larger** (`scale(1.02)` / `hover:scale-[1.02]`) on hover with smooth transitions (`transition-all duration-150`).
  - **Close / "X" Button Standard**: All close and dismiss buttons must be imported from `@truehook/ui/components/ui/x-button` (`XButton`).
  - **Select Standard**: All select menus must be imported from `@truehook/ui/components/ui/select` (`Select`) or `native-select`.

### Tier 2A: Domain Feature Modules (`apps/web/src/modules/<feature>/`)
- **Scope (Next.js Apps)**: Feature-specific components, custom hooks, types, and client API routines for `apps/web`.
- **Rules**:
  - Self-contained. Module internals are not imported by unrelated feature modules.
  - Handles the 4 core states: Loading, Empty, Error, and Success.

### Tier 2B: Route Co-located Components (`src/app/router/routes/<Route>/components/`)
- **Scope (React SPAs - `apps/dashboard`, `apps/admin`)**:
  - All presentation components for a route live co-located in `src/app/router/routes/<Route>/components/`.
  - Route-specific hooks live in `src/app/router/routes/<Route>/hooks/`.
  - The route entry file `src/app/router/routes/<Route>/index.tsx` orchestrates its local components.
  - No `src/modules/` directory is used in React SPAs.

### Tier 2C: Shared & Common Component Hierarchy (75–100% Similarity Rule)
- **Route-Level Shared (`src/app/router/shared/<Domain>/`)**:
  - When components match **75%–100% across 2 to 3 router folders**, extract them into `src/app/router/shared/<Domain>/`.
  - Examples:
    - `src/app/router/shared/Auth/AuthFooter.tsx` (Shared between `SignIn` and `SignUp`)
    - `src/app/router/shared/Auth/AuthRouteShell.tsx` (Shared between `SignIn` and `SignUp`)
    - `src/app/router/shared/Dialogs/DeleteConfirmDialog.tsx` (Shared between `Endpoints`, `EventTypes`, and `SelectApplication`)
- **App-Level Common (`src/components/common/`)**:
  - When components match **75%–100% across more than 3 router folders (> 3)**, extract them into `src/components/common/`.
  - Examples:
    - `src/components/common/PageHeader.tsx` (Shared across `Endpoints`, `EventTypes`, `Events`, `Deliveries`)
    - `src/components/common/TableSearchBar.tsx` (Shared across `Endpoints`, `EventTypes`, `Events`, `Deliveries`)
    - `src/components/common/TrueHookLogo.tsx` (Shared across all auth and brand touchpoints)

### Tier 3: Route Shells
- **Next.js (`apps/web`)**: App Router entry points in `src/app/**/page.tsx` (<80 lines).
- **React SPAs (`apps/dashboard`, `apps/admin`)**: React Router route components in `src/app/router/routes/<Route>/index.tsx` (<80 lines).

---

## 2. Standard Props Pattern

Every component must export an explicit TypeScript interface:

```typescript
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}
```

---

## 3. Mandatory Component Catalog

When creating or modifying components, register them below:

### `EditApplicationModal` (Application Settings Update Modal)
- **Path**: `apps/dashboard/src/app/router/routes/SelectApplication/components/EditApplicationModal.tsx`
- **Layer**: Tier 2B Route Co-located Component (`SelectApplication`)
- **Description**: Modal dialog for editing existing application attributes (name, description, logo URL). Displays pre-populated inputs, field validation errors, a standardized top-right `XButton`, and a save changes button with loading spinner (`Loader2`) and hover color inversion.
- **Props**:
  - `isOpen: boolean`: Modal visibility state.
  - `application: Application | null`: The application being edited.
  - `onClose: () => void`: Close callback.
  - `onSuccess: (app: Application) => void`: Callback with updated application on success.

### `DeleteConfirmDialog` (Shared Route-Level Modal)
- **Path**: `apps/dashboard/src/app/router/shared/Dialogs/DeleteConfirmDialog.tsx`
- **Layer**: Tier 2C Route-Level Shared Component (Shared across 2–3 routes: `Endpoints`, `EventTypes`, `SelectApplication`)
- **Description**: Standardized destructive confirmation modal dialog. Renders a dimmed backdrop, alert warning icon, item title, explanatory text, optional custom details box, permanent warning banner, error alert, cancel button, and destructive delete button with an animated loader when pending.
- **Props**:
  - `isOpen: boolean`: Dialog visibility state.
  - `title: string`: Main confirmation heading.
  - `description: string`: Detailed explanation of the impending deletion.
  - `details?: ReactNode`: Optional callout block (e.g. endpoint URL, cascading delete warnings).
  - `warningText?: string`: Warning message (defaults to "This action is permanent and cannot be undone.").
  - `errorMessage?: string | null`: Server or mutation error banner.
  - `isPending: boolean`: Loading state disabling triggers and animating `Loader2`.
  - `onClose: () => void`: Dialog dismiss callback.
  - `onConfirm: () => void`: Delete action trigger callback.
  - `confirmLabel?: string`: Action button text (defaults to "Delete Permanently").
  - `cancelLabel?: string`: Cancel button text (defaults to "Cancel").

### `AuthRouteShell` (Shared Route-Level Auth Shell)
- **Path**: `apps/dashboard/src/app/router/shared/Auth/AuthRouteShell.tsx`
- **Layer**: Tier 2C Route-Level Shared Component (Shared across 2 routes: `SignIn`, `SignUp`)
- **Description**: Outer page container for customer authentication routes. Enforces the `.dark` class mode on `document.documentElement`, cleans up on unmount, and renders the obsidian `#010412` canvas with embedded `BackgroundSVG`.
- **Props**:
  - `children: ReactNode`: Form card to render within the centered auth view.

### `PageHeader` (App-Level Common Header)
- **Path**: `apps/dashboard/src/components/common/PageHeader.tsx`
- **Layer**: Tier 2C App-Level Common Component (Shared across >3 routes: `Endpoints`, `EventTypes`, `Events`, `Deliveries`)
- **Description**: Universal developer dashboard page header. Displays an uppercase category badge with icon, `Heading as="h1"`, active application pill badge with `Layers` icon, description paragraph, and action buttons slot.
- **Props**:
  - `icon?: ElementType`: Lucide category icon.
  - `category: string`: Uppercase category label (e.g. "Delivery Destinations").
  - `title: string`: Page heading text.
  - `description: string`: Explanatory subtitle paragraph.
  - `application?: Application | null`: Active application model for name badge.
  - `actions?: ReactNode`: Right-aligned action buttons (Refresh, Create, Publish, etc.).

### `TableSearchBar` (App-Level Common Search & Filter Toolbar)
- **Path**: `apps/dashboard/src/components/common/TableSearchBar.tsx`
- **Layer**: Tier 2C App-Level Common Component (Shared across >3 routes: `Endpoints`, `EventTypes`, `Events`, `Deliveries`)
- **Description**: Standardized table toolbar featuring a search input with magnifying glass icon, instant clear `XButton`, optional custom filter controls (`extraFilters`), and a "Showing X of Y items" counter.
- **Props**:
  - `value: string`: Current search input string.
  - `onChange: (value: string) => void`: Change callback.
  - `placeholder?: string`: Input placeholder text.
  - `totalCount?: number`: Total unfiltered item count.
  - `filteredCount?: number`: Filtered item count.
  - `countLabel?: string`: Counter label (e.g. "registered", "events", "deliveries").
  - `extraFilters?: ReactNode`: Additional slot for dropdown filters or segment tabs.

### `AuthFooter` (Shared Route-Level Auth Footer)
- **Path**: `apps/dashboard/src/app/router/shared/Auth/AuthFooter.tsx`
- **Layer**: Tier 2C Route-Level Shared Component (Shared across 2 routes: `SignIn`, `SignUp`)
- **Description**: Subtle authentication disclaimer footer linking to Terms of Service, Privacy Policy, and Cookie Policy on `https://truehook.opnixlabs.com`.
- **Props**:
  - `actionText: string`: Action description verb phrase (e.g. "Signing In" or "Signing Up").

### `Header` (Public Web Navigation Header)
- **Path**: `apps/web/src/components/layout/Header.tsx`, re-exported via `apps/web/src/components/layout/index.ts`
- **Layer**: Shared Cross-Page Layout Component
- **Description**: Global sticky navigation header rendered across all pages in `apps/web`. Matches the body background color dynamically (`bg-background/90 text-foreground border-b border-border backdrop-blur-md`) in both light cream and dark obsidian modes. Features brand logo (`/logo1.png`), desktop navigation links (`Features`, `Docs`, `Pricing`, `Changelog`), embedded `ThemeToggle` button, primary and secondary auth action CTAs (`Sign In` and `Get Started`), and a responsive mobile drawer menu with integrated theme toggle.
- **Color Usage (Strict Semantic Classes from `globals.css`)**:
  - Container Background: `bg-background/90` with `backdrop-blur-md` and `text-foreground`
  - Typography: `text-foreground` for brand and active elements; `text-muted-foreground` for nav links
  - Hover Interactions: `hover:text-primary` (`#D9541E`) and `hover:bg-secondary2`
  - Primary Action Button: `bg-primary text-primary-foreground hover:bg-primary/90` (`#D9541E` terracotta accent)
  - Dividing Borders: `border-b border-border`
  - Keyboard Focus Ring: `focus-visible:ring-ring` (`#D9541E`)
- **Props**:
  - `className?: string`: Optional custom styling wrapper classes.
  - `links?: HeaderNavLink[]`: Custom navigation items (`label`, `href`, `external?`).
  - `signInHref?: string`: URL for sign-in action (defaults to `http://localhost:3001/signin`).
  - `signUpHref?: string`: URL for primary CTA (defaults to `http://localhost:3001/signup`).

### `ThemeToggle` (Theme Switcher Primitive, Provider & Ink Bleed Transition)
- **Path**: `packages/ui/src/components/ui/theme-toggle.tsx`, adapters at `apps/web/src/components/ui/theme-toggle.tsx`, `apps/dashboard/src/components/ui/theme-toggle.tsx`, and `apps/admin/src/components/ui/theme-toggle.tsx`
- **Layer**: Tier 1 UI Primitive & Global Provider
- **Description**: Robust theme toggle component and context provider supporting instant switching between light (Cream `#F3EEE3`) and dark (Obsidian `#010412`) modes with an authentic, organic **Ink Bleed** transition effect matching Demure / Endeavour styling. Utilizes the native browser View Transitions API (`document.startViewTransition`) paired with an alpha-channel 25-frame liquid ink sprite mask (`/ink.png`, `16000x360px`). The incoming theme (`::view-transition-new(root)`) animates with `mask-image: url('/ink.png')` across frames via CSS `steps(24)` at 60fps over 850ms, revealing fluid fractal ink tendrils, plumes, and feathered bleeding edges across the entire viewport. Features zero-flash inline script (`ThemeScript`), preloading (`<link rel="preload" href="/ink.png" />` and in-memory `new Image()`), persistent storage in `localStorage` (`truehook_theme`) and `document.cookie`, cross-tab synchronization via `storage` events, smooth animated Sun/Moon icon states, and accessible ARIA attributes with graceful instant fallback for reduced motion preferences (`prefers-reduced-motion`) and unsupported browsers.
- **Exported Symbols**:
  - `ThemeToggle`: Interactive button with Sun/Moon icons, optional label (`showLabel`), and `data-sound="click"` feedback.
  - `ThemeProvider`: Context provider maintaining theme state, automatically pre-caching the `/ink.png` sprite, and coordinating View Transitions across the application.
  - `ThemeScript`: Non-blocking `<head>` inline script preventing FOUT (flash of unstyled theme).
  - `useTheme`: React hook exposing `{ theme, setTheme, toggleTheme, mounted }`.
- **Color & Styling**:
  - Control Box: `bg-canvas text-foreground border-border hover:bg-secondary2 hover:text-primary`
  - Focus Ring: `focus-visible:ring-2 focus-visible:ring-ring` (`#D9541E`)

### `Sidebar` (Dashboard Navigation Sidebar)
- **Path**: `apps/dashboard/src/components/layout/Sidebar.tsx`
- **Layer**: Shared Cross-Page Layout Component
- **Description**: Collapsible and responsive navigation sidebar for the authenticated customer dashboard, permanently styled in TrueHook's obsidian dark mode aesthetic regardless of light/dark system mode:
  - **Surface & Aesthetics**: `#010412` obsidian surface (`bg-[#010412]`), `#F3EEE3` cream typography (`text-[#F3EEE3]`), subtle borders (`border-[#F3EEE3]/15`), and white mark branding (`/logo_dark.png` or `/small-logo-white.png` when collapsed).
  - **Collapse / Uncollapse Controls**:
    - **Expanded Mode**: Displays `TrueHookLogo` on the left and a dedicated collapse button with `ChevronLeft` on the right (`border border-[#F3EEE3]/20 bg-[#010412] text-[#F3EEE3]`). On hover, smoothly switches background to `#F3EEE3` and icon color to `#010412` with subtle scale-up feedback.
    - **Collapsed Mode**: Replaces the arrow with a centered button containing `small-logo-white.png`. Clicking the logo uncollapses (expands) the sidebar, styled with an obsidian card background (`bg-[#010412]`), subtle border, terracotta focus/hover border (`hover:border-primary`), and crisp scale-up animation without distorting the white logo.
  - **Independent Scroll Container**: Pinned header (`shrink-0`) and bottom version footer (`shrink-0`) with independent vertical scrollbar (`.sidebar-scrollbar`) dedicated strictly to the middle navigation section (`flex-1 min-h-0 overflow-y-auto`). Overflow in nav items does not scroll the sidebar header or version badge, nor does it affect main viewport scrolling.
  - **Navigation Links**: Active link uses brand terracotta (`bg-primary text-primary-foreground font-semibold shadow-xs hover:bg-[#F3EEE3] hover:text-[#010412]`), with inactive links styled in `text-[#F3EEE3]/80 hover:bg-[#F3EEE3] hover:text-[#010412] hover:scale-105 active:scale-[0.98]`.
  - **Version Badge**: Pinned at the bottom, styled with `#181818` card surface, `border-[#F3EEE3]/15`, and `text-[#F3EEE3]/60`.


### `Select` (Dashboard Adapter & Base Primitive)
- **Path**: `apps/dashboard/src/components/ui/select.tsx`, primitive at `packages/ui/src/components/ui/select.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Robust searchable select component powered by `react-select`, custom-styled for TrueHook's strict 3-color palette with a classic `react-select` aesthetic (`borderRadius: 0` sharp edges, seamless continuous option list rows, subtle indicator separator). Supports live search filtering, single-select and multi-select modes, customizable option descriptions and rich labels via `formatOptionLabel` (`{children}` preserved), right-aligned checkmark indicators on active items, rotating chevron indicator (`rotate-180` on open with smooth 150ms transition), and compact (`sm`) mode.
- **Color Usage**:
  - Control Box: `bg-canvas` (`#F3EEE3`), `border-border` (`rgba(1, 4, 18, 0.15)`), `borderRadius: 0`, `hover:border-foreground` (`#010412`), with terracotta focus ring (`#D9541E`).
  - Menu Dropdown: `bg-popover` (`#F3EEE3`), `border-border`, `borderRadius: 0`, `marginTop: 2px`, with thin custom scrollbar.
  - Option Rows: `borderRadius: 0`, seamless padding (`8px 12px`), `hover:bg-secondary2` / `focus:bg-secondary2` (`#E8E2D5`), `text-foreground` (`#010412`), with `Check` icon in `text-primary` (`#D9541E`) when selected.
  - Tag Pills (Multi-Select): `bg-secondary2` (`#E8E2D5`), `text-foreground`, `border-border`, `borderRadius: 0`.
- **Props**: Accepts standard `react-select` props (`options`, `value`, `onChange`, `isSearchable`, `isClearable`, `isMulti`, etc.) plus `size?: "sm" | "default"`.

### `Button` (Dashboard & Shared Primitive)
- **Path**: `packages/ui/src/components/ui/button.tsx`, re-exported via `apps/dashboard/src/components/ui/button.tsx` and `apps/admin/src/components/ui/button.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Central interactive button primitive conforming to TrueHook's strict interaction rules. Features `rounded-none` base radius, `hover:scale-105` micro-scale, `active:scale-[0.98]` tactile press feedback, and color styling across all variants (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`).

### `Button2` (Scale-Down Variant Primitive)
- **Path**: `packages/ui/src/components/ui/button2.tsx`, re-exported via `apps/*/src/components/ui/button2.tsx` and `button.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Interactive button variant sharing the exact same variants, sizes, colors, and accessibility tokens as `Button`, but featuring a smooth **scale-down effect on hover** (`hover:scale-95` / `hover:scale-[0.95]`) and `active:scale-[0.92]` tactile compression instead of scaling up. Useful for subtle interactive states, compact action lists, or alternative tactile visual feedback.
- **Props**: Identical to `Button` (`variant`, `size`, `className`, etc.).

### `XButton` (Dynamic Color & Rotation Button)
- **Path**: `packages/ui/src/components/ui/x-button.tsx`, adapter at `apps/dashboard/src/components/ui/x-button.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Highly configurable interactive button supporting custom width and height, two-tone color inversion (`mainColor` and `secondaryColor`), and a smooth 180° rotation effect on hover.
- **Props**:
  - `width` / `height`: Numeric (pixels) or CSS string (e.g. `32`, `"32px"`, `"100%"`).
  - `mainColor` / `maincolor`: Text color normally, background color on hover (defaults to brand terracotta `#D9541E`).
  - `secondaryColor` / `secondarycolor`: Text color on hover (defaults to clean cream `#F3EEE3`).
  - `rotateEffect`: `"icon"` (default, rotates nested SVG icons 180° on hover), `"button"` (rotates entire button), `"both"`, or `"none"`.
  - `rotateSelf`: Shorthand boolean to rotate the entire button 180° on hover.
  - `borderStyle`: `"subtle"` (default), `"solid"`, or `"none"`.
- **Usage Examples**:
  - **Table Actions (Inspect)**:
    ```tsx
    <XButton
      height={32}
      mainColor="#D9541E"
      secondaryColor="#F3EEE3"
      onClick={handleInspect}
    >
      <Eye className="h-3.5 w-3.5" />
      <span>Inspect</span>
    </XButton>
    ```
  - **Modal Dismiss ("X" Close Buttons)**:
    ```tsx
    <XButton
      width={32}
      height={32}
      borderStyle="none"
      onClick={onClose}
      aria-label="Close dialog"
      title="Close"
    >
      <X className="h-5 w-5" />
    </XButton>
    ```

### `CustomTabButton` & `CustomTabButtons`
- **Path**: `packages/ui/src/components/ui/custom-tab-buttons.tsx`, adapters in `apps/*/src/components/ui/custom-tab-buttons.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Reusable polymorphic tab and navigation button component with the visual style and interaction effects of the dashboard sidebar. Supports active terracotta highlights (`bg-primary text-primary-foreground font-semibold shadow-xs`), subtle chevron indicators, smooth hover transitions (`transition-all duration-150`), hover micro-scaling (`hover:scale-[1.02] active:scale-[0.98]`), and responsive collapsed state handling (`isCollapsed`).
- **Props Interface (`CustomTabButtonProps`)**:
  - `as?: React.ElementType`: Polymorphic component (`Link` from `react-router-dom`, `next/link`, `button`, etc.).
  - `isActive?: boolean`: Whether the tab or nav link is currently active.
  - `isCollapsed?: boolean`: Whether the container/sidebar is in icon-only collapsed mode.
  - `icon?: React.ComponentType<{ size?: number; className?: string }> | React.ReactNode`: Leading icon.
  - `label?: React.ReactNode`: Button label text or element.
  - `badge?: React.ReactNode`: Optional trailing badge (e.g., notification count).
  - `showChevron?: boolean`: Whether to show the right-aligned chevron arrow on active state (default `true`).
  - `to?: string`: Target URL for React Router links.
  - `href?: string`: Target URL for anchors/Next.js links.
  - Extends standard `React.ButtonHTMLAttributes<HTMLElement>`.

### `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- **Path**: `packages/ui/src/components/ui/card.tsx`, adapters in `apps/*/src/components/ui/card.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Structured container and showcase component designed to display telemetry metrics, entity summaries, data tables, and quick-action guides with consistent padding, subtle elevation shadow, theme reactivity, and smooth hover depth transitions (`hover:shadow-[0_5px_15px_rgba(0,0,0,0.1)] transition-all duration-300`).
- **Standard Metric Pattern**:
  ```tsx
  <Card className="border border-border bg-canvas p-5 shadow-xs">
    <CardHeader className="flex flex-row items-center justify-between p-0">
      <span className="text-xs font-medium text-muted-foreground">{metricTitle}</span>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent className="mt-3 p-0">
      <div className="text-2xl font-bold text-foreground">{metricValue}</div>
      <SubPara size="xs" className="mt-1">{metricSubtitle}</SubPara>
    </CardContent>
  </Card>
  ```
- **Props**:
  - `size?: "default" | "sm"`: Adjusts default inner spacing variables.
  - Extends standard `React.ComponentProps<"div">`.

### `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`, `TableCaption`
- **Path**: `packages/ui/src/components/ui/table.tsx`, adapters in `apps/*/src/components/ui/table.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Semantic data table system with responsive overflow handling, theme-reactive borders, hover highlight rows, and clean typographic headers. Used across all dashboard entity management views (`Endpoints`, `Events`, `Deliveries`, `EventTypes`) instead of wrapping tables in Card components.
- **Pattern**:
  ```tsx
  <div className="overflow-hidden border border-border bg-canvas shadow-xs">
    <Table className="text-xs">
      <TableHeader className="bg-secondary2/40 text-muted-foreground">
        <TableRow className="border-b border-border hover:bg-transparent">
          <TableHead className="py-3 px-4 font-semibold text-muted-foreground">Header</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-border">
        <TableRow className="hover:bg-secondary2/30 transition-colors border-b border-border">
          <TableCell className="py-3.5 px-4 font-normal">Cell Data</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
  ```

### `Toast` & `Toasts` (Stacked Morph Notifications)
- **Path**: `packages/ui/src/components/ui/toast.tsx`, adapters in `apps/*/src/components/ui/toast.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Floating top-center stacked notifications engineered with spring animations, auto-dismiss timers, swipe-to-dismiss gestures, action buttons, and clean status glyphs (`success` emerald checkmark badge in `#2D6A4F`, `error` alert badge in destructive `#D9541E`, `warning` amber triangle in `#C38B22`, `info` nautical badge in `#124060`, and `pending` spinner). Styled to mirror the `@kobra/toast` aesthetic with rounded pill geometry (`rounded-full`) for single-line messages, rounded card geometry (`rounded-2xl`) for notifications with descriptions, fixed top-center placement (`top-5`), soft elevation shadows, crisp 1px borders (`border-border`), and full theme reactivity (`#F3EEE3` in light mode, `#010412` in dark mode).
- **Exports**: `ToastSide`, `ToastAlign`, `ToastPosition`, `ToastState`, `ToastAction`, `ToastInput`, `Note`, `toast`, `dismissToast`, `Toasts`.
- **Color Usage**: Strict tokens from `globals.css` `:root`: `bg-card` surface backdrop with `backdrop-blur-md`, `border-border`, `text-foreground`, `text-muted-foreground`, `text-[#2D6A4F]` for success glyph, `text-destructive` for error badge, and `bg-foreground` & `text-background` for action buttons. Supported by `.toast-container` and `.toast-pill` rules in `globals.css` and `transpilePackages: ["@truehook/ui"]`.

### `SoundEffects` (Audio Layer)
- **Path**: `packages/ui/src/components/ui/sound.tsx`, adapters in `apps/*/src/components/ui/sound.tsx`
- **Layer**: Tier 1 UI Primitive / Audio Layer
- **Description**: Lightweight Web Audio API listener attached to `document` that detects interactive presses on `[data-slot="button"]`, `[data-sound]`, and related controls. Synthesizes non-intrusive procedural haptic feedback chimes and crisp tactile clicks entirely client-side with zero external `.mp3` loading overhead or network latency. Mounted at the root level of `apps/web` (`layout.tsx`), `apps/dashboard` (`App.tsx`), and `apps/admin` (`App.tsx`).

### `BackgroundSVG`
- **Path**: `apps/dashboard/src/components/background/BackgroundSVG.tsx`, `apps/admin/src/components/background/BackgroundSVG.tsx`
- **Layer**: Layout / Atmosphere
- **Description**: SVG wave pattern backdrop configured with `#1D1D1B` strokes and soft opacity. Exclusively scoped to authentication routes (`/signin` and `/signup`). Never used on 404 or other content routes.
- **Color Usage**: Background dark tones overlaid on `#141412`.

### `BottomWaves`
- **Path**: `packages/ui/src/components/ui/bottom-waves.tsx`, adapter at `apps/dashboard/src/components/background/BottomWaves.tsx`
- **Layer**: Layout / Atmosphere
- **Description**: Decorative SVG multi-layered wave graphic positioned at the bottom of pages (`h-[350px] sm:h-[450px]`). Features subtle pastel gradient waves in light blues (`#EAF2FF`, `#DCE9FF`, `#C9DCFF`) positioned with negative z-index (`pointer-events-none absolute bottom-0 left-0 -z-10`).
- **Color Usage**: Ambient nautical blue/cream tones for light mode surfaces.

### `TrueHookLogo`
- **Path**: `apps/dashboard/src/components/common/TrueHookLogo.tsx`, `apps/admin/src/modules/auth/TrueHookLogo.tsx`
- **Layer**: Branding / Auth (Common Component)
- **Description**: Interlocking webhook chain symbol with accessible SVG title, `small-logo-black.png` brand mark, and optional badge (e.g., "ADMIN").

### `SocialButtons`
- **Path**: `apps/admin/src/modules/auth/SocialButtons.tsx`
- **Layer**: Auth Module
- **Description**: Stacked secondary action buttons for GitHub, Google, and SSO authentication with centered icon assets.

### `SignInForm` & `SignUpForm`
- **Path**: `apps/dashboard/src/app/router/routes/SignIn/components/SignInForm.tsx`, `apps/dashboard/src/app/router/routes/SignUp/components/SignUpForm.tsx`
- **Layer**: Customer Auth Routes (`SignIn`, `SignUp`)
- **Constants**: `SignIn/constant.ts` (`SIGN_IN_CONSTANTS`), `SignUp/constant.ts` (`SIGN_UP_CONSTANTS`)
- **Description**: Centered, dark translucent auth cards (`max-w-[440px]`, `bg-[#181816]/90`, `border-[#262624]`) powered by React 19 SPA API integration. Features email/password authentication, field validation, password visibility toggles, pending submission spinners, error banners in `#ea5c47`, and seamless redirect upon authentication.
- **Color Usage**:
  - Primary CTA button: Terracotta accent (`bg-primary` / `#D9541E`) with hover scale 1.05 and hover color inversion.
  - Error state / banners: `text-destructive` / `bg-destructive/10`.
  - Card & Canvas: `#010412` obsidian canvas with embedded `BackgroundSVG`.

### `DashboardHeader`
- **Path**: `apps/dashboard/src/components/layout/DashboardHeader.tsx`
- **Layer**: Layout Component
- **Description**: Sticky navigation header in clean cream/light mode (`#F3EEE3`). Displays TrueHook logo on the top-left, interactive Application Select pill (`Layers` icon, current active application name, and rotating chevron) with a dropdown popover to instantly switch between active applications, an "Open application panel" link routing to the full management view, and a circular user avatar on the top-right with user profile dropdown.
- **Color Usage**: Background `bg-background/90`, border `border-border`, active application pill `bg-canvas border-border hover:bg-secondary2`, active item indicator `text-primary` (`#D9541E`).

### `ApplicationSelector`
- **Path**: `apps/dashboard/src/app/router/routes/SelectApplication/components/ApplicationSelector.tsx`
- **Layer**: Tier 2B Route Orchestrator (`SelectApplication`)
- **Constants**: `SelectApplication/constant.ts` (`formatCreatedDate`, `MONTH_NAMES`)
- **Composed Sub-components**:
  - `ApplicationSelectDropdown`: Dropdown selector built with `@truehook/ui` Select and custom option badges.
  - `ApplicationDetailsCard`: Detailed display of the selected application (UUID with copy button, description, creation date, edit button, and delete button).
  - `CreateApplicationModal`: Modal dialog to register a new application with validation (name, description, logo URL) and standardized `XButton`.
  - `EditApplicationModal`: Modal dialog to update application attributes with pre-populated fields and `XButton`.
  - `DeleteApplicationDialog`: Confirmation dialog for cascading application deletion.
- **Key Behaviors**:
  - Saves the selected application to `localStorage` and forwards the user to `/dashboard`.
  - Automatically restores selected application on mount.
- **Props Interface**:
  - `initialApplications: Application[]`

### `DashboardOverview`
- **Path**: `apps/dashboard/src/app/router/routes/Dashboard/components/DashboardOverview.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Dashboard`)
- **Constants**: `Dashboard/constant.ts` (`DASHBOARD_CONSTANTS`, `METRIC_ICONS`)
- **Composed Sub-components**:
  - `DashboardWelcome`: Header section featuring application name, description, and link to register endpoints.
  - `DashboardMetrics`: 4-card telemetry grid (Active Endpoints, Events Streamed, Delivery Success, HMAC Signing) with Lucide metric icons.
  - `DashboardQuickStart`: Getting-started onboarding card with quick action links to events dispatch and API documentation.
- **Props Interface**:
  - `user: AuthUser | null`
  - `application?: Application | null`

### `QueryProvider`
- **Path**: `apps/dashboard/src/components/providers/QueryProvider.tsx`
- **Layer**: Global Application Provider
- **Description**: TanStack React Query client provider wrapping the root dashboard layout. Configured with a 60-second default `staleTime`, window focus revalidation disabled, and automatic single retry policy.

### `EventTypesManager`
- **Path**: `apps/dashboard/src/app/router/routes/EventTypes/components/EventTypesManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`EventTypes`)
- **Constants**: `EventTypes/constant.ts` (`EVENT_TYPE_COLUMNS`, `formatEventTypeDate`)
- **Composed Sub-components**:
  - `EventTypeMetricCards`: Configured event types metric count card.
  - `EventTypesTable`: Monospace identifier pill with copy button, description, creation date, and edit/delete row actions.
  - `EventTypesEmptyState`: Empty states for zero event types or empty search results.
  - `CreateEventTypeModal`: Modal dialog for creating new event types with RFC schema validation and `XButton`.
  - `EditEventTypeModal`: Modal dialog for editing existing event types with `XButton`.
  - `DeleteEventTypeDialog`: Destructive confirmation dialog for removing event types.
- **Props Interface**:
  - `application: Application | null`
  - `initialEventTypes: EventType[]`

### `EndpointsManager`
- **Path**: `apps/dashboard/src/app/router/routes/Endpoints/components/EndpointsManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Endpoints`)
- **Constants**: `Endpoints/constant.ts` (`ENDPOINT_COLUMNS`, `formatEndpointDate`, `maskSigningSecret`)
- **Composed Sub-components**:
  - `EndpointMetricCards`: 3-card overview grid (Total Endpoints, Active Delivery, Paused/Inactive).
  - `EndpointsTable`: Destination URLs with protocol tags, subscribed event badges with overflow count, active/disabled status pills, masked secret toggle, edit action, and delete trigger.
  - `EndpointsEmptyState`: Empty states for no endpoints configured or unmatched search queries.
  - `CreateEndpointModal`: Modal dialog for registering webhook endpoints with URL validation and `EventTypeMultiSelect`.
  - `EditEndpointModal`: Modal dialog for modifying endpoint settings, secrets, and events.
  - `DeleteEndpointDialog`: Confirmation modal warning of permanent webhook traffic drop.
  - `EventTypeMultiSelect`: Tag-based multi-select combobox for subscribing endpoints to event types.
- **Props Interface**:
  - `application: Application | null`
  - `initialEndpoints: Endpoint[]`

### `Sidebar`
- **Path**: `apps/dashboard/src/components/layout/Sidebar.tsx`
- **Layer**: Shared Structural Layout Component
- **Description**: Collapsible and responsive navigation sidebar styled with the sleek obsidian theme (`dark bg-[#010412]`, `text-[#F3EEE3]`, `border-[#F3EEE3]/15`).
  - **Desktop Collapse**: Toggles between expanded (`w-60`) and compact collapsed mode (`md:w-16`). When collapsed, navigation titles hide and icons center (`h-10 w-10`), with an expand button in the sidebar header.
  - **Mobile Drawer**: Off-screen on mobile (`-translate-x-full`) with smooth slide-in transition (`translate-x-0`). Includes close (`X`) button and closes automatically when clicking links or backdrop.
  - **Navigation & Active Highlighting**: Highlights active route with terracotta accent (`bg-primary text-primary-foreground font-semibold shadow-xs`) and right-aligned `ChevronRight` indicator. Inactive items use `text-muted-foreground hover:bg-[#F3EEE3]/10 hover:text-foreground`.
  - **Footer**: Subtle copyright stamp automatically hidden when collapsed on desktop.
- **Color Usage**: Strict 3-color dark palette: `bg-[#010412]`, border `border-[#F3EEE3]/15`, active indicator `bg-primary` (`#D9541E`), text `text-muted-foreground` (`#F3EEE3a6`) / `hover:text-foreground` (`#F3EEE3`).

### `ProtectedLayoutShell`
- **Path**: `apps/dashboard/src/components/layout/ProtectedLayoutShell.tsx`
- **Layer**: Layout Wrapper Component
- **Description**: Client-side layout shell that orchestrates the viewport containment (`h-screen max-h-screen overflow-hidden`), collapsible sidebar with independent navigation scroll, mobile overlay backdrop, sticky `DashboardHeader` (`shrink-0`), and isolated scrollable main content viewport (`<main className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">`) for authenticated customer routes.
- **Props Interface**:
  - `user: AuthUser | null`
  - `application: Application | null`
  - `children: React.ReactNode`

### `NotFound`
- **Path**:
  - Implementation: `packages/ui/src/components/ui/not-found.tsx`, `packages/ui/src/components/not-found.tsx`
  - Adapters: `apps/web/src/components/ui/not-found.tsx`, `apps/dashboard/src/components/ui/not-found.tsx`, `apps/admin/src/components/ui/not-found.tsx`
  - Routes: `apps/web/src/app/not-found.tsx`
- **Layer**: Atomic UI Primitive (`ui`) / Global 404 Route Shell
- **Description**: Centered, theme-reactive 404 error display built with TrueHook semantic tokens (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-primary`, `text-primary`, `text-muted-foreground`). Features an `ERROR 404` pill badge, oversized `404` display in `text-primary`, a horizontal disconnected endpoint diagram (`TrueHook / Webhook Platform` -> dashed line with radiating `×` node -> `Endpoint / Your Receiving URL`), bold `"Looks like this endpoint went missing."` headline with accent underline, description, subtle corner arc/dot/perspective-grid accents, and `Back to home` / `Documentation` action buttons (`h-11`) with hover color inversion and `hover:scale-105`.
- **Color Usage**:
  - Surfaces & Text: Semantic `bg-background` (`#F3EEE3` light / `#010412` dark), `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`.
  - Accent: `bg-primary` / `text-primary` (`#D9541E` terracotta) for oversized `404`, pill border, diagram icons/break node, headline divider, and primary CTA.
- **Props Interface**:
  - `statusCode?: string` (Default: `"404"`)
  - `badgeText?: string` (Default: `"ERROR 404"`)
  - `title?: React.ReactNode` (Default: `"Looks like this endpoint went missing."`)
  - `description?: string` (Default: `"We couldn't find the page you're looking for. It may have been moved, deleted, or never existed."`)
  - `primaryAction?: NotFoundAction` (`{ label, href, onClick, variant, icon }`, defaults to `"Back to home"` -> `"/"`)
  - `secondaryAction?: NotFoundAction | null` (Defaults to `"Documentation"` -> `"/docs"`; pass `null` to hide)

### `EventsManager`
- **Path**: `apps/dashboard/src/app/router/routes/Events/components/EventsManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Events`)
- **Constants**: `Events/constant.ts` (`EVENT_TABLE_COLUMNS`, `formatEventDate`, `getEventRelativeTime`)
- **Composed Sub-components**:
  - `EventMetricCards`: 3-card telemetry summary (Dispatched Events, Event Types, Fanout Ratio).
  - `EventsTable`: High-contrast data table with monospace event IDs, copy feedback, event type pills, payload previews, fanout counters, timestamps, and inspection triggers.
  - `EventsEmptyState`: Empty state for zero events or filter reset states.
  - `PublishEventModal`: Modal dialog for emitting test webhook events with JSON validator and syntax highlighting.
  - `EventDetailModal`: Full event telemetry inspector displaying payload, timestamp, and fanout deliveries target list.
- **Props Interface**:
  - `application: Application | null`
  - `initialEvents: EventItem[]`
  - `totalEvents: number`
  - `eventTypes: EventType[]`

### `PublishEventModal`
- **Path**: `apps/dashboard/src/app/router/routes/Events/components/PublishEventModal.tsx`
- **Layer**: Tier 2B Route Co-located Dialog (`Events`)
- **Description**: Modal dialog for emitting webhook events. Contains an empty state guiding users to create event types if none are registered, an event type dropdown selector, an interactive JSON payload editor with "Format JSON" and "Sample Data" utilities, real-time RFC-8259 syntax validation alerts, a standardized `XButton`, and submission states with loading spinners.
- **Props Interface**:
  - `isOpen: boolean`
  - `applicationId: string`
  - `eventTypes: EventType[]`
  - `onClose: () => void`
  - `onSuccess?: (event: EventDetail) => void`

### `EventDetailModal`
- **Path**: `apps/dashboard/src/app/router/routes/Events/components/EventDetailModal.tsx`
- **Layer**: Tier 2B Route Co-located Dialog (`Events`)
- **Description**: Comprehensive inspection dialog displaying the full event payload with one-click JSON copy, copyable event ID, formatted timestamp, standardized `XButton`, and a detailed fanout deliveries target list with destination URLs, status badges (`success`, `failed`, `pending`), attempt counts, and direct links to the deliveries telemetry view.
- **Props Interface**:
  - `isOpen: boolean`
  - `applicationId: string`
  - `event: EventItem | null`
  - `onClose: () => void`

### `DeliveriesManager`
- **Path**: `apps/dashboard/src/app/router/routes/Deliveries/components/DeliveriesManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Deliveries`)
- **Constants**: `Deliveries/constant.ts` (`DELIVERY_COLUMNS`, `formatDeliveryDate`, `getDeliveryRelativeTime`)
- **Composed Sub-components**:
  - `DeliveryMetricCards`: 4-card delivery health summary (Total Deliveries, Successful Deliveries, Failed Deliveries, Avg Latency).
  - `DeliveriesTable`: Status badges with icons, POST method tags, copyable URLs, attempt counts, relative times, and replay triggers.
  - `DeliveriesEmptyState`: Empty filter and zero-delivery states.
  - `DeliveryDetailModal`: Comprehensive attempt telemetry modal with HTTP status codes, headers, response body, latency, and instant replay action.
- **Props Interface**:
  - `application: Application | null`
  - `initialDeliveries: DeliveryItem[]`
  - `totalDeliveries: number`

### `DeliveryDetailModal`
- **Path**: `apps/dashboard/src/app/router/routes/Deliveries/components/DeliveryDetailModal.tsx`
- **Layer**: Tier 2B Route Co-located Dialog (`Deliveries`)
- **Description**: Telemetry modal for inspecting delivery attempts. Displays destination endpoint URL with copy action, delivery ID, scheduled next attempt notice, original event payload code block, standardized `XButton`, and an accordion-style attempt history list. Each attempt displays its attempt number, HTTP status code badge (with 2xx success and error tints), duration in milliseconds, error diagnostic callouts, formatted outgoing request headers, and formatted HTTP response body. Also provides an instant delivery replay trigger with loading state.
- **Props Interface**:
  - `isOpen: boolean`
  - `applicationId: string`
  - `delivery: DeliveryItem | null`
  - `onClose: () => void`

### `MyAccountManager`
- **Path**: `apps/dashboard/src/app/router/routes/MyAccount/components/MyAccountManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`MyAccount`)
- **Constants**: `MyAccount/constant.ts` (`SECURITY_REQUIREMENTS`, `formatAccountDate`)
- **Composed Sub-components**:
  - `AccountOverviewCard`: User avatar, name, email, copyable account ID, role badge, and account creation date.
  - `AccountProfileForm`: Editable form for updating user full name and email with validation.
  - `AccountSecurityCard`: Password policy checklist and security credential controls.
- **Props Interface**:
  - `user: AuthUser | null`

### `SettingsManager`
- **Path**: `apps/dashboard/src/app/router/routes/Settings/components/SettingsManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Settings`)
- **Constants**: `Settings/constant.ts` (`DEFAULT_SETTINGS`, `SECURITY_FEATURES`)
- **Composed Sub-components**:
  - `WorkspaceSettingsCard`: Active workspace details, UUID copy button, and theme mode toggle.
  - `DeliveryPolicyCard`: Outgoing HTTP connection timeout slider/number input (3s–60s), max retry attempts with exponential jitter backoff, and security guardrail checklist (HMAC-SHA256, SSRF protection, DNS revalidation, payload size limits).
  - `AlertRulesCard`: Delivery failure email alerts toggle, consecutive failure threshold, and weekly digest preferences.
- **Props Interface**:
  - `application: Application | null`
  - `user: AuthUser | null`

### `HelpSupportManager`
- **Path**: `apps/dashboard/src/app/router/routes/Help/components/HelpSupportManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Help`)
- **Constants**: `Help/constant.ts` (`FAQ_ITEMS`, `RESOURCE_CARDS`, `TICKET_CATEGORIES`)
- **Composed Sub-components**:
  - `HelpResourceCards`: Quickstart, Signature Verification, and API Documentation cards with external/internal links.
  - `HelpFaqSection`: Collapsible accordion FAQ list explaining at-least-once delivery, retry backoff, and SSRF security.
  - `HelpContactForm`: Support ticket submission form with category selection, issue description, and ticket reference ID generation.
- **Props Interface**:
  - None (Self-contained presentation and ticket submission state)

### `AdminHeader`
- **Path**: `apps/admin/src/components/layout/AdminHeader.tsx`
- **Layer**: Layout Adapter / Navigation
- **Description**: Sticky operator header featuring optional mobile sidebar toggle button, optional `TrueHookLogo` (`badge="ADMIN"`), `ThemeToggle`, operator profile, and sign out control.
- **Props Interface**:
  - `user: AdminUser | null`
  - `onToggleMobileSidebar?: () => void`
  - `showLogo?: boolean`

### `Sidebar` (Admin Navigation Sidebar)
- **Path**: `apps/admin/src/components/layout/Sidebar.tsx`
- **Layer**: Layout Adapter / Navigation
- **Description**: Always-dark collapsible navigation sidebar matching `apps/dashboard` (`#010412` surface, `CustomTabButton` items, desktop collapse/expand toggle with `small-logo-white.png`, mobile slide-out drawer with `XButton`, and `TrueHook Admin v1.0.0` footer tag). Navigation links cover Fleet & Health (`/overview`), Dashboard (`/dashboard`), Applications (`/applications`), Endpoints (`/endpoints`), Events (`/events`), Deliveries (`/deliveries`), and Event Types (`/event-types`).
- **Props Interface**:
  - `isMobileOpen: boolean`
  - `setIsMobileOpen: (open: boolean) => void`
  - `isDesktopCollapsed: boolean`
  - `setIsDesktopCollapsed: (collapsed: boolean) => void`
  - `navLinks?: NavLinkItem[]`

### `ProtectedLayoutShell` (Admin Layout Shell)
- **Path**: `apps/admin/src/components/layout/ProtectedLayoutShell.tsx`
- **Layer**: Layout Adapter
- **Description**: Full-height flex shell composing the collapsible `Sidebar`, sticky `AdminHeader`, and scrollable main content container (`max-w-7xl`) for all authenticated admin routes.
- **Props Interface**:
  - `children: React.ReactNode`
  - `user: AdminUser | null`

### `TableSearchBar` (Admin Common Search & Filter Toolbar)
- **Path**: `apps/admin/src/components/common/TableSearchBar.tsx`
- **Layer**: Tier 2C App-Level Common Component
- **Description**: Standardized search and filter toolbar matching `apps/dashboard`, with `Search` icon input, `XButton` clear trigger, `extraFilters` slot, and `Showing X of Y` counter.

### `TableAppUserFilters` (Admin Common Application & User Table Filters)
- **Path**: `apps/admin/src/components/common/TableAppUserFilters.tsx`
- **Layer**: Tier 2C App-Level Common Component
- **Description**: Dual `NativeSelect` dropdown filter bar listing all applications and all tenant users from `AdminAppContext`, with a quick Clear trigger, embedded in every admin table.
- **Props Interface**:
  - `selectedAppId: string`
  - `onAppChange: (appId: string) => void`
  - `selectedUserId: string`
  - `onUserChange: (userId: string) => void`

### `AdminDashboardManager`
- **Path**: `apps/admin/src/app/router/routes/Dashboard/components/DashboardManager.tsx`
- **Layer**: Tier 2B Route Orchestrator (`Dashboard`)
- **Constants**: `Dashboard/constant.ts` (`DASHBOARD_CONSTANTS`, `formatDashboardDate`)
- **Composed Sub-components**:
  - `DashboardTelemetryCards`: Real-time active endpoints, dispatched events, delivery count, and success rate cards.
  - `DashboardRecentDeliveries`: Live delivery attempt pipeline table with status indicators and quick diagnose links.
  - `DashboardRecentEvents`: Recent events stream table with JSON payload previews and fanout counters.
- **Props Interface**:
  - None (Consumes `AdminAppContext` for active scope)

### `OverviewManager`
- **Path**: `apps/admin/src/modules/overview/OverviewManager.tsx`
- **Layer**: Feature Domain Module (`modules/overview`)
- **Description**: Central telemetry and operator control panel for TrueHook fleet. Displays real-time database connection status, API gateway health and latency, registered tenant counters, and cross-tenant directory with live search, account UUID copying, and registration timestamps.
- **Props Interface**:
  - `initialUsers: TenantUser[]`
  - `initialHealth: SystemHealthStatus`
  - `adminUser: AdminUser | null`
  - `error?: string`

### `AdminSignInForm`
- **Path**: `apps/admin/src/modules/auth/AdminSignInForm.tsx`
- **Layer**: Feature Domain Module (`modules/auth`)
- **Description**: Operator authentication card powered by React `useActionState` and BFF `signInAction`. Validates email and password, displays server error diagnostics, supports dev credentials quick-fill, and sets secure HTTP-only cookies on successful login.
- **Props Interface**:
  - None (Self-contained auth state)

### `Footer`
- **Path**: `apps/web/src/components/layout/Footer.tsx`
- **Layer**: Layout Component (`components/layout`)
- **Description**: Universal public footer for `apps/web`. Composes brand logo, dynamic theme support, "Systems Operational" status pill, structured navigation links (Platform, Company, Legal), and copyright notices.
- **Props Interface**:
  - None (Self-contained presentation)

### `ContactSection`
- **Path**: `apps/web/src/modules/contact/ContactSection.tsx`
- **Layer**: Feature Domain Module (`modules/contact`)
- **Description**: Technical support and inquiry interface. Features direct email channels with response SLAs (Technical Support, Security, Enterprise/Billing), interactive message submission form with inline confirmation, and quick documentation FAQs.
- **Props Interface**:
  - None (Self-contained state)

### `AboutContent`
- **Path**: `apps/web/src/modules/about/AboutContent.tsx`
- **Layer**: Feature Domain Module (`modules/about`)
- **Description**: TrueHook origin story and technical architecture overview. Features 6 architectural pillars (At-Least-Once Delivery, Durable Jitter & Backoff, HMAC-SHA256, SSRF Shield, Attempt Telemetry, Battle-Tested Stack) and core engineering principles.
- **Props Interface**:
  - None (Self-contained presentation)

### `LegalNav`
- **Path**: `apps/web/src/modules/legal/LegalNav.tsx`
- **Layer**: Sub-navigation Primitive (`modules/legal`)
- **Description**: Tab navigation bar switching between Terms & Conditions (`/terms`), Privacy Policy (`/privacy`), Cookie Policy (`/cookies`), and Refund Policy (`/refund`). Rendered at the top of every legal page.
- **Props Interface**:
  - None (Reads Next.js pathname)

### `TermsContent`
- **Path**: `apps/web/src/modules/legal/TermsContent.tsx`
- **Layer**: Feature Domain Module (`modules/legal`)
- **Description**: Legal terms of service detailing at-least-once delivery semantics, endpoint idempotency requirements, Acceptable Use Policy, credential security, 30-day telemetry retention, and liability limits. Includes `LegalNav` and links to `/privacy`, `/cookies`, and `/refund`.
- **Props Interface**:
  - None (Self-contained presentation)

### `PrivacyContent`
- **Path**: `apps/web/src/modules/legal/PrivacyContent.tsx`
- **Layer**: Feature Domain Module (`modules/legal`)
- **Description**: Privacy policy outlining TrueHook's zero payload monetization guarantee, ephemeral webhook payload processing, TLS 1.3 / AES-256 encryption standards, and GDPR/CCPA/DPDP data rights. Includes `LegalNav` and links to `/cookies`.
- **Props Interface**:
  - None (Self-contained presentation)

### `CookiesContent`
- **Path**: `apps/web/src/modules/legal/CookiesContent.tsx`
- **Layer**: Feature Domain Module (`modules/legal`)
- **Description**: Cookie & local storage disclosure detailing exact `localStorage` keys (`truehook_token`, `truehook_user`, `truehook_selected_app`, `truehook_selected_app_id`, `truehook_theme`), zero ad/tracking cookie guarantee, legal compliance (ePrivacy, PECR, GDPR, CCPA, DPDP), and instructions for clearing stored data.
- **Props Interface**:
  - None (Self-contained presentation)

### `RefundContent`
- **Path**: `apps/web/src/modules/legal/RefundContent.tsx`
- **Layer**: Feature Domain Module (`modules/legal`)
- **Description**: Billing and refund policy detailing the 14-day 100% money-back guarantee on paid plans, tiered monthly SLA downtime credits (<99.95%), cancellation policies, and refund submission instructions. Includes `LegalNav`.
- **Props Interface**:
  - None (Self-contained presentation)

### `Heading`
- **Path**: `packages/ui/src/components/ui/heading.tsx`, adapters in `apps/*/src/components/ui/heading.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Modular, polymorphic typography primitive for page and section headings. Engineered with strict font smoothing (`font-sans antialiased text-foreground tracking-tight transition-colors duration-150`) and crisp typography metrics matching Geist and Inter standards. Complies strictly with TrueHook's custom semantic color system (`text-foreground`, `text-primary`, `text-muted-foreground`, `text-brass`, `text-destructive`).
- **Props Interface**:
  - `as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span" | "div"`: Rendered HTML tag (default `"h1"`).
  - `size?: "default" | "5xl" | "4xl" | "3xl" | "2xl" | "xl" | "lg" | "md" | "sm"`: Font size and responsive scale (`2xl` renders `text-xl sm:text-2xl font-bold tracking-tight leading-snug`).
  - `variant?: "default" | "muted" | "primary" | "destructive" | "brass"`: Semantic color token variant.
  - `weight?: "bold" | "semibold" | "medium" | "normal" | "extrabold"`: Font weight.
  - `tracking?: "tight" | "tighter" | "normal" | "wide"`: Letter spacing.
  - Extends standard `React.HTMLAttributes<HTMLHeadingElement>`.

### `SubHeading`
- **Path**: `packages/ui/src/components/ui/sub-heading.tsx` & `heading.tsx`, adapters in `apps/*/src/components/ui/sub-heading.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Polymorphic sub-heading primitive for section subtitles, card headers, and kicker labels. Uses `font-sans antialiased` with tuned leading and tracking for crystal-clear readability.
- **Props Interface**:
  - `as?: "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div"`: Rendered HTML tag (default `"h2"`).
  - `size?: "default" | "xl" | "lg" | "md" | "sm" | "xs"`: Scale (`xs` provides mono uppercase kicker styling; `sm` provides `text-sm font-semibold tracking-tight`).
  - `variant?: "default" | "foreground" | "primary" | "destructive" | "brass"`: Semantic color variant (default `muted`).
  - `weight?: "semibold" | "medium" | "normal" | "bold"`: Font weight.
  - Extends standard `React.HTMLAttributes<HTMLHeadingElement>`.

### `SubPara` (alias `SubParagraph`)
- **Path**: `packages/ui/src/components/ui/sub-para.tsx` & `heading.tsx`, adapters in `apps/*/src/components/ui/sub-para.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Polymorphic paragraph primitive for supporting copy, explanations, secondary descriptions, and captions with grayscale font antialiasing (`font-sans antialiased`).
- **Props Interface**:
  - `as?: "p" | "span" | "div"`: Rendered HTML tag (default `"p"`).
  - `size?: "default" | "base" | "sm" | "lg" | "xs"`: Text size and line height (`sm` provides `text-sm leading-normal`).
  - `variant?: "default" | "foreground" | "dim" | "primary" | "destructive" | "brass"`: Semantic color variant (default `muted`).
  - `weight?: "normal" | "medium"`: Font weight.
  - Extends standard `React.HTMLAttributes<HTMLParagraphElement>`.

### `CustomTabButton` & `CustomTabButtons`
- **Path**: `packages/ui/src/components/ui/custom-tab-buttons.tsx`, adapters in `apps/*/src/components/ui/custom-tab-buttons.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Reusable polymorphic tab and navigation button component with the visual style and interaction effects of the dashboard sidebar. Supports active terracotta highlights (`bg-primary text-primary-foreground font-semibold shadow-xs`), subtle chevron indicators, smooth hover transitions (`transition-all duration-150`), hover micro-scaling (`hover:scale-[1.02] active:scale-[0.98]`), and responsive collapsed state handling (`isCollapsed`).
- **Props Interface (`CustomTabButtonProps`)**:
  - `as?: React.ElementType`: Polymorphic component (`Link` from `react-router-dom`, `next/link`, `button`, etc.).
  - `isActive?: boolean`: Whether the tab or nav link is currently active.
  - `isCollapsed?: boolean`: Whether the container/sidebar is in icon-only collapsed mode.
  - `icon?: React.ComponentType<{ size?: number; className?: string }> | React.ReactNode`: Leading icon.
  - `label?: React.ReactNode`: Button label text or element.
  - `badge?: React.ReactNode`: Optional trailing badge (e.g., notification count).
  - `showChevron?: boolean`: Whether to show the right-aligned chevron arrow on active state (default `true`).
  - `to?: string`: Target URL for React Router links.
  - `href?: string`: Target URL for anchors/Next.js links.
  - Extends standard `React.ButtonHTMLAttributes<HTMLElement>`.

### `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- **Path**: `packages/ui/src/components/ui/card.tsx`, adapters in `apps/*/src/components/ui/card.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Structured container and showcase component designed to display telemetry metrics, entity summaries, data tables, and quick-action guides with consistent padding, subtle elevation shadow, theme reactivity, and smooth hover depth transitions (`hover:shadow-[0_5px_15px_rgba(0,0,0,0.1)] transition-all duration-300`).
- **Standard Metric Pattern**:
  ```tsx
  <Card className="border border-border bg-canvas p-5 shadow-xs">
    <CardHeader className="flex flex-row items-center justify-between p-0">
      <span className="text-xs font-medium text-muted-foreground">{metricTitle}</span>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent className="mt-3 p-0">
      <div className="text-2xl font-bold text-foreground">{metricValue}</div>
      <SubPara size="xs" className="mt-1">{metricSubtitle}</SubPara>
    </CardContent>
  </Card>
  ```
- **Props**:
  - `size?: "default" | "sm"`: Adjusts default inner spacing variables.
  - Extends standard `React.ComponentProps<"div">`.

### `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`, `TableCaption`
- **Path**: `packages/ui/src/components/ui/table.tsx`, adapters in `apps/*/src/components/ui/table.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Semantic data table system with responsive overflow handling, theme-reactive borders, hover highlight rows, and clean typographic headers. Used across all dashboard entity management views (`Endpoints`, `Events`, `Deliveries`, `EventTypes`) instead of wrapping tables in Card components.
- **Pattern**:
  ```tsx
  <div className="overflow-hidden border border-border bg-canvas shadow-xs">
    <Table className="text-xs">
      <TableHeader className="bg-secondary2/40 text-muted-foreground">
        <TableRow className="border-b border-border hover:bg-transparent">
          <TableHead className="py-3 px-4 font-semibold text-muted-foreground">Header</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-border">
        <TableRow className="hover:bg-secondary2/30 transition-colors border-b border-border">
          <TableCell className="py-3.5 px-4 font-normal">Cell Data</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
  ```

### `Toast` & `Toasts`
- **Path**: `packages/ui/src/components/ui/toast.tsx`, adapters in `apps/*/src/components/ui/toast.tsx`, package stylesheet in `packages/ui/src/globals.css`
- **Layer**: Tier 1 UI Primitive
- **Description**: Toast notification system featuring morphing pill alerts, drag-to-dismiss gesture, swipe animations, and self-contained CSS styles (`.toast-container`, `.toast-pill`, `.toast-detail`, reduced-motion, reduced-transparency) embedded directly in the package component.
- **Exported Symbols**:
  - `toast(input: string | ToastInput)`: Imperative trigger function.
  - `dismissToast(id: string)`: Programmatic dismissal function.
  - `Toasts`: Portal container mount component.
  - `toastStyles`: Exported CSS string containing `.toast-container`, `.toast-pill`, and `.toast-detail` styles.

### `DashboardCharts` (Customer Dashboard Activity & Status Charts)
- **Path**: `apps/dashboard/src/app/router/routes/Dashboard/components/DashboardCharts.tsx`
- **Layer**: Tier 2B Route Co-located Component (`Dashboard`)
- **Description**: Interactive telemetry visualization panel for the customer dashboard. Features:
  - **Webhook Ingestion & Delivery Volume (AreaChart)**: Multi-series gradient area chart plotting successful deliveries (terracotta `var(--primary)`), jittered exponential retries (`var(--warning)`), and permanent failures over selectable time ranges (`24h`, `7d`, `30d`).
  - **HTTP Status Breakdown (Horizontal BarChart)**: Categorized response distribution (`2xx Success`, `Retrying`, `4xx Client Err`, `5xx Server Err`) with custom hover tooltips and reliability indicators (99.9% SLO target, active backoff).
  - Graceful baseline telemetry preview when newly initialized with 0 deliveries.
- **Props Interface**:
  - `deliveries: DeliveryItem[]`
  - `totalEvents: number`
  - `totalDeliveries: number`

### `DashboardTelemetryCharts` (Admin Console Telemetry & Fleet Charts)
- **Path**: `apps/admin/src/app/router/routes/Dashboard/components/DashboardTelemetryCharts.tsx`
- **Layer**: Tier 2B Route Co-located Component (`Dashboard`)
- **Description**: Operator-grade telemetry and pipeline throughput panel for the TrueHook Admin Console. Features:
  - **Fleet Webhook Deliveries & Queue Ingestion (AreaChart)**: Real-time time-series area chart tracking fleet-wide delivery successes, backoff retries, and dropped deliveries across all tenant endpoints with a 24h / 7d / 30d time window switch.
  - **Delivery State Distribution (Horizontal BarChart)**: Status breakdown across all tenant events (`Delivered (2xx)`, `Retrying`, `Pending Queue`, `Failed / Dropped`) paired with system latency metrics and SSRF protection status indicators.
- **Props Interface**:
  - `stats?: SystemStats`
  - `recentDeliveries?: AdminDelivery[]`
  - `recentEvents?: AdminEvent[]`

### `Chart` (`ChartContainer`, `ChartTooltip`, `ChartLegend`)
- **Path**: `packages/ui/src/components/ui/chart.tsx`, adapters in `apps/dashboard/src/components/ui/chart.tsx` and `apps/admin/src/components/ui/chart.tsx`
- **Layer**: Tier 1 UI Primitive
- **Description**: Accessible, responsive charting wrapper built on top of Recharts 3.8. Automatically maps theme variables to CSS custom properties (`--color-<key>`), wraps charts in responsive containers, and provides unified, styled tooltips (`ChartTooltipContent`) matching TrueHook's color tokens and font standards.
- **Exported Symbols**:
  - `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`

---

## 4. Documentation Protocol

Whenever a component is added or modified:
1. Update this catalog (`docs/frontend/components.md`) with its props and purpose.
2. Ensure it satisfies the 5-color palette and minimalist constraints.
3. Validate with Biome (`pnpm --filter @truehook/web format && pnpm --filter @truehook/web lint`).
