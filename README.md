# Hawassa City Water Supply & Sewerage Service Request Tracking and Escalation System

## 1. Project Overview

A production-ready monorepo for the **Web-Based Water Supply and Sewerage Service Request Tracking and Escalation System for Hawassa City**. It supports citizen service requests, complaints, reference-number tracking, delay follow-up and escalation, branch-scoped staff case management, and scoped CSV reporting.

## 2. Technology Stack

- **Citizen & Staff Web Apps**: React 19, TypeScript, Vite 7, React Router 7, Clerk (`@clerk/clerk-react`), Vitest 4
- **Mobile App**: Kotlin, Jetpack Compose, Clerk Android SDK (`apps/android`)
- **Backend API**: ASP.NET Core Web API (.NET 10), Entity Framework Core, SQL Server (`services/api`)
- **Shared Workspace Package**: `@hawassa/demo-data` (synthetic fixtures, case state machine, CSV export)
- **Deployment**: Independent Vercel projects for `citizen-web` and `staff-web`; dedicated .NET host + SQL Server for `services/api`

## 3. Monorepo Folder Structure

```text
Hawassa-city-Water-supply-tracking-and-escalation-system/
├── apps/
│   ├── citizen-web/            # Citizen portal (Vercel project: hawassa-water-citizen)
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI & auth guards
│   │   │   ├── context/        # App, locale, and Clerk/demo auth state
│   │   │   ├── layouts/        # Public and portal shells
│   │   │   ├── pages/          # Route-level pages (auth, dashboard, cases, etc.)
│   │   │   ├── routes/         # Application route table
│   │   │   ├── services/       # Backend API client (VITE_API_BASE_URL)
│   │   │   ├── types/          # Domain & API types
│   │   │   └── utils/          # Localization copy (en, am, sid) & formatters
│   │   ├── .env.example
│   │   ├── vercel.json
│   │   ├── vite.config.ts
│   │   └── vitest.config.ts
│   ├── staff-web/              # Staff workspace (Vercel project: hawassa-water-staff)
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI & staff role guards
│   │   │   ├── context/        # Staff session, Clerk & /me role verification
│   │   │   ├── layouts/        # Staff sidebar & header shell
│   │   │   ├── pages/          # Dashboard, queue, walk-ins, claims, escalations, reports
│   │   │   ├── routes/         # Staff route table
│   │   │   ├── services/       # Backend API client & staff role verification
│   │   │   ├── types/          # Domain & StaffAccount types
│   │   │   └── utils/          # Formatters & workflow transition map
│   │   ├── .env.example
│   │   ├── vercel.json
│   │   ├── vite.config.ts
│   │   └── vitest.config.ts
│   └── android/                # Kotlin / Jetpack Compose citizen client
├── packages/
│   └── demo-data/              # Shared @hawassa/demo-data workspace
├── services/
│   └── api/                    # ASP.NET Core Web API + EF Core + SQL Server
├── contracts/
│   └── openapi/hawassa.v1.json # OpenAPI v1 contract
├── docs/                       # Deployment, retention, role & workflow docs
├── infra/                      # Docker Compose & API Dockerfile
├── scripts/                    # Development & automation scripts
├── .editorconfig
├── .prettierrc
├── package.json
└── package-lock.json
```

## 4. Installation Instructions

Requirements: **Node.js 22+** and **npm 10+**.

```bash
npm install
```

> The root `package-lock.json` is authoritative for all npm workspaces (`apps/citizen-web`, `apps/staff-web`, `packages/demo-data`). Do not create separate lockfiles inside app folders.

## 5. How to Run `citizen-web`

```bash
npm run dev:citizen
```

- Local URL: `http://localhost:5173`
- Supports English (`en`), Amharic (`am`), and Sidamo (`sid`).
- When `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY` are not set, the app runs in local synthetic demo mode.

## 6. How to Run `staff-web`

```bash
npm run dev:staff
```

- Local URL: `http://localhost:5174`
- Supports branch case review, walk-in entry, property claims, escalations, delay configuration, and CSV export.

## 7. How to Build and Verify Both Applications

```bash
# Build both web apps
npm run build

# Build individually
npm run build:citizen
npm run build:staff

# Typecheck both web apps
npm run typecheck

# Run all workspace tests
npm test
```

Production bundles are output to `apps/citizen-web/dist/` and `apps/staff-web/dist/`.

## 8. Environment Variable Configuration

Each web app includes an `.env.example` file (`apps/citizen-web/.env.example` and `apps/staff-web/.env.example`):

```env
VITE_API_BASE_URL=
VITE_CLERK_PUBLISHABLE_KEY=
```

- Never place backend secrets (`Clerk__SecretKey`, SQL Server connection strings, `Telegram__GatewayToken`) in `VITE_*` variables.
- Keep separate Clerk instances and API URLs for local development, Vercel preview, and production.

## 9. Vercel Deployment Instructions

Deploy the two React apps as **two independent Vercel projects** connected to the same GitHub repository:

### Citizen Web (`hawassa-water-citizen`)
- **Root Directory**: `apps/citizen-web`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Include source files outside of the Root Directory in the Build Step**: **Enabled** (required for root `package-lock.json` and `packages/demo-data`)
- **SPA Routing**: Configured via `apps/citizen-web/vercel.json` (`rewrites` to `/index.html`)
- **Environment Variables**: `VITE_API_BASE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`

### Staff Web (`hawassa-water-staff`)
- **Root Directory**: `apps/staff-web`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Include source files outside of the Root Directory in the Build Step**: **Enabled**
- **SPA Routing**: Configured via `apps/staff-web/vercel.json` (`rewrites` to `/index.html`)
- **Environment Variables**: `VITE_API_BASE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`

> Add both Vercel production domains to your Clerk Dashboard allowed origins/domains and to the backend API's `Cors__AllowedOrigins`.

## 10. Backend API Integration Requirements

- The ASP.NET Core Web API (`services/api/src/Hawassa.Api`) and SQL Server database are hosted separately from Vercel.
- Both web apps communicate with the API via `src/services/apiClient.ts` using `VITE_API_BASE_URL`.
- Clerk issues user session JWTs (`Bearer <token>`), and the ASP.NET Core API validates the JWT issuer/signing key (`Clerk__Issuer`) and enforces role/branch authorization in `Hawassa.Api`.
- Staff authorization is verified against `/api/v1/me` (`kind === "staff"` and `roleCode`) rather than trusting client-side state alone.
- Update `Cors__AllowedOrigins` on the API to match the exact Vercel production URLs (e.g., `https://hawassa-water-citizen.vercel.app,https://hawassa-water-staff.vercel.app`).

See [docs/deployment.md](docs/deployment.md), [docs/demo-script.md](docs/demo-script.md), [docs/retention.md](docs/retention.md), and [docs/decisions.md](docs/decisions.md) for detailed operations and architecture notes.
