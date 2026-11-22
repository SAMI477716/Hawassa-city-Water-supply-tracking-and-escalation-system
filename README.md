# Hawassa Water Service

Review-demo monorepo for citizen water-service requests, complaints, staff case management, escalation, and reporting. All checked-in demo records are synthetic.

## Applications

- `apps/citizen-web` - responsive citizen portal with English, Amharic, and Sidamo locale resources
- `apps/staff-web` - branch-scoped staff workspace, case actions, escalations, and CSV reporting
- `services/api` - ASP.NET Core API with SQL Server persistence and policy boundaries
- `apps/android` - Kotlin/Jetpack Compose citizen-client scaffold
- `packages/demo-data` - shared synthetic fixtures and browser demo state
- `contracts/openapi/hawassa.v1.json` - versioned HTTP contract

## Quick start (web demo)

Requirements: Node.js 22+ and npm 10+.

```bash
npm install
npm run dev:citizen
# in another terminal
npm run dev:staff
```

Citizen web runs at `http://localhost:5173`; staff web runs at `http://localhost:5174`. The web demo intentionally uses browser-local synthetic state when `VITE_API_BASE_URL` is not set. Use the **Reset demo** action in Settings to restore fixtures.

Demo sign-in accepts any syntactically valid email. Suggested personas:

- Citizen: `hana.demo@example.test`
- Customer Service Head: `customer-service.demo@example.test`
- Branch Manager: `manager.demo@example.test`

## Checks

```bash
npm test
npm run build
```

The API and Android checks additionally require their native toolchains:

```bash
docker compose -f infra/compose.yaml up -d
dotnet restore HawassaWaterService.sln
dotnet test HawassaWaterService.sln
dotnet run --project services/api/src/Hawassa.Api

cd apps/android
./gradlew testDebugUnitTest assembleDebug
```

Apply deployment migrations independently of API startup:

```bash
dotnet ef database update \
  --project services/api/src/Hawassa.Infrastructure \
  --startup-project services/api/src/Hawassa.Api
```

## Environment

Copy `.env.example` to the relevant host's secret/environment configuration. Never put Clerk, Telegram, database, storage, or signing secrets into a web bundle or APK. The API fails closed for provider-backed identity flows when their configuration is absent; local web demo authentication is visibly marked as demo-only.

## Import from Git into Vercel

Create two Vercel projects from this repository. For the citizen project select Root Directory `apps/citizen-web`; for the staff project select `apps/staff-web`. Keep **Include source files outside of the Root Directory in the Build Step** enabled so npm can resolve the shared `@hawassa/demo-data` workspace from the repository root. Each app's checked-in `vercel.json` selects Vite, runs its local build, publishes `dist`, preserves SPA deep links, and adds static-asset caching and baseline security headers.

Vercel detects the root `package-lock.json` and installs the npm workspace automatically. Add `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY` separately to both projects, using matching preview/production API and Clerk environments.

## Demo scope and known readiness gates

The implemented review slice covers the eight seeded categories, multiple properties, request/complaint submission, staff queue and actions, follow-up/escalation, notifications, branch-aware reporting, CSV formula neutralization, and localized navigation/content. The following remain deployment gates rather than simulated claims:

- Clerk tenant setup and verified cross-client email sessions
- Telegram Gateway credentials and the phone-only re-entry decision
- production file storage and malware/content scanning
- hosted .NET/SQL scheduler selection and public HTTPS verification
- native-speaker sign-off for Amharic and Sidamo terminology
- Android device smoke test, release signing, and APK publication

See [docs/demo-script.md](docs/demo-script.md), [docs/deployment.md](docs/deployment.md), [docs/retention.md](docs/retention.md), and [docs/decisions.md](docs/decisions.md).
