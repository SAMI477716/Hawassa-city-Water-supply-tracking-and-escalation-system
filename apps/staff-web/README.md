# Hawassa Water — Staff Workspace

Branch-scoped staff React + TypeScript + Vite application for the **Web-Based Water Supply and Sewerage Service Request Tracking and Escalation System for Hawassa City**.

## Features

- Branch dashboard with open, awaiting review, overdue, and escalation counts
- Service requests and complaints queue with search and status filters
- Case review, workflow transitions, and citizen-visible progress updates
- Walk-in case entry, property ownership claim review, and escalation resolution
- Scoped CSV report export (excluding personal contact details and internal notes)
- Clerk authentication (`@clerk/clerk-react`) + backend `/api/v1/me` staff role verification, with local demo fallback when unconfigured

## Development

From the repository root:

```bash
npm install
npm run dev:staff
```

Runs at `http://localhost:5174`.

## Environment Variables

Copy `.env.example` to `.env.local` for local overrides:

```env
VITE_API_BASE_URL=http://localhost:5080/api/v1
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

## Build & Test

```bash
npm run build:staff
npm run typecheck --workspace staff-web
npm test --workspace staff-web
```

## Vercel Deployment

- **Project Name**: `hawassa-water-staff`
- **Root Directory**: `apps/staff-web`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Outside-root files**: Keep **Include source files outside of the Root Directory in the Build Step** enabled so npm workspaces resolve `@hawassa/demo-data` and the root `package-lock.json`.
