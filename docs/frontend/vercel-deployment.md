# Vercel Deployment Guide

This guide details the deployment setup and procedures for the TrueHook pnpm monorepo on [Vercel](https://vercel.com).

---

## 1. Monorepo Architecture on Vercel

TrueHook is organized as a pnpm monorepo with three frontend applications in `apps/`:

| Application | Directory | Framework Preset | Output Directory | Routing / Rewrite Needs |
| :--- | :--- | :--- | :--- | :--- |
| **Web** (`@truehook/web`) | `apps/web` | **Next.js** | `.next` | Native Next.js App Router |
| **Dashboard** (`@truehook/dashboard`) | `apps/dashboard` | **Vite** | `dist` | Client SPA rewrites to `/index.html` via `apps/dashboard/vercel.json` |
| **Admin** (`@truehook/admin`) | `apps/admin` | **Vite** | `dist` | Client SPA rewrites to `/index.html` via `apps/admin/vercel.json` |

On Vercel, each application is deployed as its **own distinct Vercel Project** linked to the same Git repository, using the **Root Directory** setting to isolate each app while retaining workspace package resolution (`packages/ui`, `packages/tsconfig`).

---

## 2. Deploying `apps/web` (Step-by-Step)

### Option A: Via Vercel Web Dashboard (Recommended for Git CI/CD)

1. **Push your code to GitHub / GitLab / Bitbucket**:
   Ensure `package.json`, `.gitignore`, `pnpm-lock.yaml`, and `apps/web/vercel.json` are committed.

2. **Create New Project on Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new).
   - Select your TrueHook repository.

3. **Configure Project Settings**:
   - **Project Name**: `truehook-web` (or your preferred name).
   - **Framework Preset**: `Next.js`.
   - **Root Directory**: Click **Edit** and choose `apps/web`.
     > [!IMPORTANT]
     > Ensure the toggle **"Include source files outside of the Root Directory in the Build Step"** remains **enabled** (checked by default). This allows Vercel to access shared monorepo packages (`packages/ui`, `packages/tsconfig`, and root `pnpm-lock.yaml`).
   - **Build & Output Settings**:
     - *Build Command*: Leave default or set to `pnpm --filter @truehook/web build`
     - *Output Directory*: Next.js default (`.next`)
     - *Install Command*: Leave default (`pnpm install`)

4. **Environment Variables**:
   - `apps/web` is currently purely static/public content and does not require mandatory runtime env variables.

5. **Deploy**:
   - Click **Deploy**. Vercel will install dependencies across the monorepo and run `next build`.

---

### Option B: Via Vercel CLI

You can also deploy directly from your local terminal:

1. **Log in to Vercel**:
   ```bash
   pnpm dlx vercel login
   ```

2. **Deploy `apps/web` to Preview**:
   From the repository root:
   ```bash
   pnpm dlx vercel apps/web
   ```
   Or `cd apps/web && pnpm dlx vercel`.
   When prompted:
   - Set up and deploy `apps/web`? **Yes**
   - Which scope? Select your team/account
   - Link to existing project? **No** (first time) or **Yes**
   - Project name: `truehook-web`
   - In which directory is your code located? `./` (if inside `apps/web`) or `./apps/web` (if at root)

3. **Deploy `apps/web` to Production**:
   ```bash
   pnpm dlx vercel apps/web --prod
   ```

---

## 3. Preparation for Deploying All Three Apps

When you are ready to deploy `apps/dashboard` and `apps/admin`:

### A. Client SPA Rewrites (`vercel.json`)
Both Dashboard and Admin are React Router SPAs built with Vite. Direct navigation or refreshing subpaths (e.g. `/signin`, `/endpoints`, `/events`) requires Vercel to route all requests back to `/index.html`.

This is already pre-configured in:
- [`apps/dashboard/vercel.json`](file:///Users/shivamgupta/Code/TrueHook/apps/dashboard/vercel.json)
- [`apps/admin/vercel.json`](file:///Users/shivamgupta/Code/TrueHook/apps/admin/vercel.json)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### B. Deploying `apps/dashboard`
1. On Vercel, create a new project: **Import** the same TrueHook repository.
2. **Project Name**: `truehook-dashboard`.
3. **Framework Preset**: `Vite`.
4. **Root Directory**: `apps/dashboard`.
5. **Build Command**: `pnpm --filter @truehook/dashboard build` (or default `vite build`).
6. **Output Directory**: `dist`.
7. **Environment Variables**:
   - `VITE_BACKEND_URL`: URL of your deployed TrueHook Go API (e.g. `https://api.truehook.com`).

### C. Deploying `apps/admin`
1. On Vercel, create a new project: **Import** the same TrueHook repository.
2. **Project Name**: `truehook-admin`.
3. **Framework Preset**: `Vite`.
4. **Root Directory**: `apps/admin`.
5. **Build Command**: `pnpm --filter @truehook/admin build` (or default `vite build`).
6. **Output Directory**: `dist`.
7. **Environment Variables**:
   - `VITE_BACKEND_URL`: URL of your deployed TrueHook Go API.

---

## 4. Root Build & Validation Commands

You can verify the builds locally across any or all apps at any time:

```bash
# Build all apps in the monorepo
pnpm build

# Build apps individually
pnpm build:web
pnpm build:dashboard
pnpm build:admin
```
