# Hawassa Water — Citizen Web Portal

Citizen-facing React + TypeScript + Vite application for the **Web-Based Water Supply and Sewerage Service Request Tracking and Escalation System for Hawassa City**.

## Features

- Public landing page with English (`en`), Amharic (`am`), and Sidamo (`sid`) localization
- Water service requests (new connection, meter inspection, meter replacement, reconnection) and complaints
- Case tracking by reference number with citizen-visible progress timeline
- Delay follow-up and escalation submission
- Household properties overview, notifications inbox, and account settings
- Clerk authentication (`@clerk/clerk-react`) with local demo fallback when `VITE_CLERK_PUBLISHABLE_KEY` is not set

## Development

From the repository root:

```bash
npm install
npm run dev:citizen
```

Runs at `http://localhost:5173`.

## Environment Variables

Copy `.env.example` to `.env.local` for local overrides:

```env
VITE_API_BASE_URL=http://localhost:5080/api/v1
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

## Build & Test

```bash
npm run build:citizen
npm run typecheck --workspace citizen-web
npm test --workspace citizen-web
```

## Vercel Deployment

- **Project Name**: `hawassa-water-citizen`
- **Root Directory**: `apps/citizen-web`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Outside-root files**: Keep **Include source files outside of the Root Directory in the Build Step** enabled so npm workspaces resolve `@hawassa/demo-data` and the root `package-lock.json`.
