# Deployment and operations runbook

This runbook explains how to deploy and test the Hawassa Water Service review implementation: two Vercel web projects, the ASP.NET Core API with SQL Server, and the Android citizen application.

> **Current scope:** the citizen and staff websites are review/demo applications backed by synthetic browser-local state. They do not yet call the API or use Clerk. Android initializes Clerk and embeds an API base URL, but its current screens are also demo UI and no API networking layer consumes that URL. The API is a separate integration target. Telegram verification, private evidence storage, scheduled jobs, production Android signing, and production data onboarding remain release gates.

## 1. Deployment topology

Deploy the repository as four independently versioned components:

| Component | Repository path | Runtime | Public endpoint |
| --- | --- | --- | --- |
| Citizen web | `apps/citizen-web` | Vercel/Vite static site | `https://<citizen-domain>` |
| Staff web | `apps/staff-web` | Vercel/Vite static site | `https://<staff-domain>` |
| API | `services/api/src/Hawassa.Api` | .NET 10-capable host | `https://<api-domain>` |
| Database | SQL Server 2022 or compatible managed SQL Server | Private network | None |

Recommended request flow:

```text
Citizen web ─┐
Staff web ───┼── HTTPS ──> API ── private connection ──> SQL Server
Android ─────┘
```

Terminate TLS at the hosting platform or reverse proxy. Only the API and two web applications should be internet-accessible. SQL Server should accept connections only from the API and a controlled migration runner.

Production should eventually include private object storage and a scheduler. Those integrations are not implemented in this review slice; do not represent them as active until their authorization, scanning, cleanup, and scheduled-job paths are implemented and tested.

## 2. Environment model

Keep review, staging, and production isolated. Never point a Vercel preview or debug APK at production data.

| Environment | Purpose | Data | Identity | Suggested endpoint type |
| --- | --- | --- | --- | --- |
| Local | Developer testing | Synthetic | Clerk test or placeholders | `localhost` / emulator loopback |
| Review/preview | Stakeholder review | Synthetic only | Clerk test | Vercel preview URLs |
| Staging | End-to-end verification | Approved test data | Separate test/staging instance | Stable staging domains |
| Production | Public service | Approved operational data | Production instance | Controlled custom domains |

Use separate databases, API secrets, Clerk instances, and future storage containers for each environment. Promote the same tested commit, but inject environment-specific configuration at runtime or build time.

## 3. Prerequisites

- Git.
- Node.js 22+ and npm 10+.
- .NET SDK 10.0.100 or a compatible 10.0 patch selected by `global.json`.
- SQL Server 2022 locally, or a compatible managed SQL Server.
- Docker with Compose for the local dependencies.
- JDK 17 and Android SDK 37 for reproducible Android builds.
- Vercel access to the Git repository.
- A Clerk test instance for API/Android identity testing.
- `dotnet-ef` 10.x for Entity Framework migrations.
- Android platform tools (`adb`) for device installation.

Run commands from the repository root unless a section says otherwise.

## 4. Pre-deployment validation

### Web

```bash
npm ci
npm test
npm run typecheck
npm run build
```

Expected output:

```text
apps/citizen-web/dist/
apps/staff-web/dist/
```

The root `package-lock.json` is authoritative. Do not create per-application lockfiles.

### API

```bash
dotnet restore HawassaWaterService.sln
dotnet build HawassaWaterService.sln --configuration Release --no-restore
dotnet test HawassaWaterService.sln --configuration Release --no-build
python3 -m json.tool contracts/openapi/hawassa.v1.json >/dev/null
```

### Android

```bash
cd apps/android
./gradlew testDebugUnitTest assembleDebug --stacktrace
cd ../..
```

The APK is written to `apps/android/app/build/outputs/apk/debug/app-debug.apk`.

The Android project currently has no unit-test source files, so `testDebugUnitTest` reports `NO-SOURCE`. Verification still requires successful compilation and assembly, APK installation, and a device smoke test.

## 5. Local integration environment

Copy the example settings without committing the resulting `.env` file:

```bash
cp .env.example .env
```

Start SQL Server and the placeholder Azurite service:

```bash
docker compose --env-file .env -f infra/compose.yaml up -d
docker compose --env-file .env -f infra/compose.yaml ps
```

The stack exposes SQL Server at `localhost:1433` and Azurite at `localhost:10000`. Azurite is reserved for future storage integration; the current API does not use it.

Apply migrations and run the API:

```bash
dotnet ef database update \
  --project services/api/src/Hawassa.Infrastructure \
  --startup-project services/api/src/Hawassa.Api

dotnet run --project services/api/src/Hawassa.Api
```

Run each website in a separate terminal:

```bash
npm run dev:citizen
npm run dev:staff
```

Local web URLs are `http://localhost:5173` and `http://localhost:5174`. Use the API URL printed by `dotnet run` and request `/healthz`.

## 6. SQL Server and migrations

### Provision the database

Create an environment-specific database such as `HawassaWaterStaging` or `HawassaWaterProduction`. Where possible, use separate identities:

1. A migration identity allowed to create and alter schema objects.
2. A runtime identity limited to the tables and operations the API needs.

Require encrypted transport. Do not use the local `sa` example or `TrustServerCertificate=True` in production.

Example runtime setting:

```text
ConnectionStrings__Hawassa=Server=tcp:<private-host>,1433;Database=<database>;User ID=<runtime-user>;Password=<secret>;Encrypt=True;TrustServerCertificate=False
```

Store this in the API host's secret manager, never in Git, Vercel, a browser bundle, an APK, or shell history.

### Review seeded data

The initial migration contains synthetic review data: demo Clerk subjects, branches, a household, and properties. This is useful locally but is not a production onboarding strategy.

Before production:

- decide whether synthetic seed rows are permitted;
- add a reviewed migration that removes or replaces demo-only rows if required;
- never edit an already-applied migration in place;
- provision real Clerk subjects and staff grants through an approved process.

### Generate a production migration script

Generate and archive a reviewable idempotent script:

```bash
mkdir -p artifacts
dotnet ef migrations script --idempotent \
  --project services/api/src/Hawassa.Infrastructure \
  --startup-project services/api/src/Hawassa.Api \
  --output artifacts/hawassa-migrations.sql
```

Have a database reviewer inspect the SQL and backup plan. Apply it with the migration identity using the organization's approved SQL tool.

For a controlled non-production environment, migrations can be applied directly:

```bash
dotnet ef database update \
  --project services/api/src/Hawassa.Infrastructure \
  --startup-project services/api/src/Hawassa.Api \
  --connection "<migration-connection-string>"
```

Do not run migrations from API startup and do not let multiple replicas race to apply them. Apply migrations once before shifting traffic.

### Backup gate

Before every production migration:

1. Record the current commit and latest applied migration.
2. Take a database backup or provider snapshot.
3. Verify that the backup completed.
4. Confirm the restore procedure and target recovery time.
5. Apply the reviewed migration.
6. Verify migration history and database-backed API operations.

## 7. Deploy the ASP.NET Core API

The repository does not currently contain a production `Dockerfile` or provider-specific infrastructure definition. Use a .NET 10-capable host with native .NET build support, or add and review container packaging before selecting a container-only provider.

### Publish and start

```bash
dotnet publish services/api/src/Hawassa.Api/Hawassa.Api.csproj \
  --configuration Release \
  --output artifacts/api
```

From `artifacts/api`, start the application with:

```bash
dotnet Hawassa.Api.dll
```

Configure the assigned listener, for example `ASPNETCORE_URLS=http://0.0.0.0:<port>`. Public traffic must use HTTPS. Verify the provider's forwarded-protocol behavior because the application uses HTTPS redirection.

### API configuration

ASP.NET Core maps double underscores in environment-variable names to configuration sections.

| Variable | Secret | Current use | Required action |
| --- | --- | --- | --- |
| `ASPNETCORE_ENVIRONMENT` | No | Runtime environment | Set `Staging` or `Production` when hosted |
| `ASPNETCORE_URLS` | No | Listener binding | Set if the platform does not inject one |
| `ConnectionStrings__Hawassa` | Yes | SQL Server | Required outside local development |
| `Clerk__Issuer` | No | JWT authority/issuer | Required for authenticated API requests |
| `Cors__AllowedOrigins` | No | Exact browser origins | Required after web domains are known |
| `Retention__CaseDays` | No | Reserved setting | No retention worker is implemented |
| `Clerk__SecretKey` | Yes | Reserved | Add only when server-side Clerk calls require it |
| `Telegram__GatewayToken` | Yes | Reserved | Telegram endpoints currently return unavailable |
| `Storage__Container` and provider credentials | Yes where applicable | Reserved | Storage integration is not implemented |

Example non-secret values:

```text
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://0.0.0.0:8080
Clerk__Issuer=https://<clerk-instance-domain>
Cors__AllowedOrigins=https://<citizen-domain>,https://<staff-domain>
Retention__CaseDays=90
```

Do not use wildcard CORS. Preview domains change; either explicitly allow approved previews or connect previews to a dedicated review API.

### Deployment order

1. Publish the API from the release commit.
2. Configure secrets and environment variables.
3. Verify SQL network access from the runner and API.
4. Back up SQL Server.
5. Apply migrations once.
6. Start a new API revision without production traffic when supported.
7. Verify liveness, authentication, CORS, and a database-backed endpoint.
8. Shift traffic to the revision.
9. Retain the previous revision until the observation window passes.

### API smoke tests

```bash
HAWASSA_API_URL=https://<api-domain>
curl --fail --show-error "$HAWASSA_API_URL/healthz"
curl --fail --show-error "$HAWASSA_API_URL/api/v1/catalog/categories"
curl --include "$HAWASSA_API_URL/api/v1/me"
```

The last request should reject anonymous access. `/healthz` reports process liveness only; it does not query SQL Server and is not proof that migrations or credentials are correct.

Check CORS:

```bash
curl --include \
  --header "Origin: https://<citizen-domain>" \
  "$HAWASSA_API_URL/api/v1/catalog/categories"
```

Confirm `Access-Control-Allow-Origin` exactly matches the approved origin, then repeat for staff.

Complete database verification with a short-lived test token whose subject has a matching account:

```bash
curl --fail --show-error \
  --header "Authorization: Bearer <short-lived-test-token>" \
  "$HAWASSA_API_URL/api/v1/me"
```

Never paste production tokens into documentation, issues, CI logs, or shared transcripts.

## 8. Deploy both web applications to Vercel

The monorepo needs two Vercel projects because citizen and staff have different roots, domains, and lifecycles.

### Citizen project

1. Select **Add New → Project** in Vercel.
2. Import this Git repository.
3. Use a name such as `hawassa-water-citizen`.
4. Set **Root Directory** to `apps/citizen-web`.
5. Keep **Include source files outside of the Root Directory in the Build Step** enabled. The root lockfile and `packages/demo-data` require it.
6. Keep Vercel's detected install command.
7. Let `apps/citizen-web/vercel.json` supply Vite, `npm run build`, `dist`, SPA fallback, asset caching, and security headers.
8. Add environment values for the intended Vercel environment.
9. Deploy and record the preview URL and commit.

### Staff project

Repeat the import with:

- name such as `hawassa-water-staff`;
- Root Directory `apps/staff-web`;
- outside-root source inclusion enabled;
- `apps/staff-web/vercel.json` as the configuration.

Keep the projects separate so domains, access controls, variables, approvals, and rollbacks remain explicit.

### Vercel variables

Reserve these browser-safe values in both projects:

| Variable | Example | Exposure |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://<api-domain>/api/v1` | Public browser bundle |
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_live_<value>` or test equivalent | Public browser bundle |

Anything prefixed `VITE_` is public. Never place a Clerk secret, SQL password, Telegram token, storage credential, signing password, or private API token in a `VITE_` variable.

The current review websites do not read these variables and continue to use synthetic browser-local state. Setting them reserves the intended values but does not connect the current sites to API or Clerk.

Set Preview and Production values separately. Preview deployments must use review/staging services, never production credentials or data.

### Domains and CORS

After assigning stable Vercel domains:

1. Add and verify the citizen domain in the citizen project.
2. Add and verify the staff domain in the staff project.
3. Enforce HTTPS.
4. Update API `Cors__AllowedOrigins` with both exact origins, without paths or trailing slashes.
5. Restart/redeploy the API if configuration is not dynamically reloaded.
6. Repeat the CORS checks.

### Web smoke tests

For each project:

- verify the intended commit and Root Directory;
- load the home page in a private browser window;
- directly open and refresh a nested SPA route;
- ensure JavaScript/CSS return `200` and are not replaced by `index.html`;
- test English, Amharic, and Sidamo in the citizen app;
- follow `docs/demo-script.md` with synthetic personas;
- inspect the console for uncaught errors;
- ensure no secret or real personal data appears in source, responses, or browser storage.

Vercel deployment protection is useful for staff previews, but it is not a replacement for application-level staff authorization.

## 9. Clerk configuration

### API

Set `Clerk__Issuer` to the issuer in tokens sent to the API. The API validates issuer, lifetime, and signing key via its JWT authority. Audience validation is currently disabled and must be reviewed before production.

The seed subjects `demo_citizen_hana` and `demo_staff_bekele` do not automatically match real Clerk users. Create a controlled account and staff-provisioning process before production authentication.

### Android

Enable Clerk Native API and register:

- package `et.hawassawater.citizen`;
- SHA-256 fingerprints for approved debug/review certificates;
- the production upload/app-signing certificate when release distribution is enabled.

Generate the local signing report:

```bash
cd apps/android
./gradlew signingReport
cd ../..
```

Only the publishable key belongs in the application. Never embed `Clerk__SecretKey`.

## 10. Build and distribute Android

### Build a review APK

Pass the target environment as Gradle properties. Retain the `/api/v1/` trailing slash.

```bash
cd apps/android
./gradlew clean testDebugUnitTest assembleDebug \
  -PAPI_BASE_URL=https://<api-domain>/api/v1/ \
  -PCLERK_PUBLISHABLE_KEY=pk_test_<value>
cd ../..
```

These values are compiled into `BuildConfig` and are not secret. Never pass server credentials to Gradle. The current Android source initializes Clerk with the publishable key, but does not yet use `API_BASE_URL` for network requests.

Create a named review artifact and checksum:

```bash
mkdir -p output/apk
cp apps/android/app/build/outputs/apk/debug/app-debug.apk \
  output/apk/hawassa-water-citizen-<version>-debug.apk
shasum -a 256 output/apk/hawassa-water-citizen-<version>-debug.apk
```

Record commit, version, API and Clerk environments, size, checksum, build time, and reviewer.

### Install and inspect

```bash
adb devices
adb install -r output/apk/hawassa-water-citizen-<version>-debug.apk
aapt dump badging output/apk/hawassa-water-citizen-<version>-debug.apk
```

The standard Android emulator reaches a local computer at `10.0.2.2`. A physical device cannot use that alias; use a reachable HTTPS staging API.

### Device smoke test

- Launch on at least one physical Android 7.0/API 24+ device.
- Complete Clerk sign-in against the intended test instance.
- Inspect the built configuration and confirm the intended API base URL; do not treat this as an API connectivity test until an Android networking layer is implemented.
- Exercise home, request, complaint, cases, inbox, and settings.
- Rotate and background/restore the app.
- Test slow and unavailable networks.
- Confirm no server secret appears in APK contents or logcat.
- Confirm public certificate validation succeeds.
- Uninstall/reinstall once to test first-run behavior.

### GitHub Actions artifact

The `Demo release` workflow builds a synthetic-data debug artifact:

1. Open **Actions → Demo release → Run workflow**.
2. Enter a version such as `0.1.0-review.1`.
3. Wait for `testDebugUnitTest assembleDebug`.
4. Download the artifact containing `app-debug.apk` and `SHA256SUMS`.
5. Verify the checksum before distribution.

Artifacts expire after 30 days. The workflow currently uses placeholder/default API and Clerk values unless it is extended to inject approved build inputs.

### Production signing gate

The repository is not configured for a signed production release. Before app-store distribution:

1. Create and secure an upload key outside Git.
2. Add a release signing configuration that reads CI secrets or untracked properties.
3. Enable Play App Signing or the chosen store equivalent.
4. Back up upload-key recovery material under organizational control.
5. Build and verify a signed AAB/APK with `apksigner`.
6. Register the production signing fingerprint with Clerk.
7. Test the release variant against staging.

Never commit `.jks` files, passwords, or exported private keys.

## 11. Coordinated deployment sequence

1. Freeze the release commit and confirm CI is green.
2. Record versions and prepare a change/rollback ticket.
3. Verify SQL Server, API secrets, DNS, and TLS.
4. Back up SQL Server.
5. Apply the reviewed migration once.
6. Deploy and verify the API.
7. Deploy and verify citizen web.
8. Deploy and verify staff web.
9. Update/retest the API CORS allowlist if final domains changed.
10. Build Android against the same API/Clerk environment.
11. Install and test on a physical device.
12. Enable traffic or distribute the approved artifact.
13. Monitor logs and errors during the observation window.
14. Close the release after functional and access-negative checks pass.

## 12. Post-deployment checklist

### Platform

- [ ] Public endpoints have valid HTTPS certificates.
- [ ] All components refer to the same environment.
- [ ] Database is private and encrypted.
- [ ] Backup and restore are verified.
- [ ] Deployed commit is recorded for every component.

### API and authorization

- [ ] `/healthz` and public catalog succeed.
- [ ] Protected endpoints reject anonymous calls.
- [ ] A valid provisioned Clerk identity succeeds.
- [ ] Invalid issuer, expired, and malformed tokens fail.
- [ ] One citizen cannot retrieve another citizen's case.
- [ ] One branch cannot retrieve or mutate another branch's case.
- [ ] Citizens cannot call staff routes.
- [ ] CSV excludes private description, address, contact, and evidence fields.

### Web

- [ ] Citizen/staff use separate Vercel projects and domains.
- [ ] Production builds use the intended commit.
- [ ] SPA refresh works.
- [ ] All three locales render.
- [ ] Delivered JavaScript contains no secrets.
- [ ] Browser console has no unexpected errors.

### Android

- [ ] Checksum is recorded.
- [ ] Package is `et.hawassawater.citizen`.
- [ ] Signing fingerprint is registered with Clerk.
- [ ] App installs and launches on a physical device.
- [ ] Public HTTPS API calls succeed.
- [ ] No private key or server credential is embedded.

### Operations

- [ ] Logs exclude personal data, tokens, connection strings, and evidence.
- [ ] Alerts cover API unavailability and elevated server errors.
- [ ] Database connectivity is checked independently of `/healthz`.
- [ ] Review data is labeled synthetic.
- [ ] Unimplemented Telegram, storage, retention, and scheduler features are not represented as active.

## 13. Rollback

### Web

Promote the last known-good Vercel deployment for each project independently, then repeat both smoke tests.

### API

Shift traffic to the previous revision or redeploy the previous artifact. Check database compatibility first; an old API may not work after a schema change.

### Database

Prefer a forward-fix migration. Use a reverse migration only after reviewing data impact. Restore the verified backup for destructive/corrupting failures. Never improvise by deleting migration-history rows.

### Android

A distributed APK cannot be recalled. Publish a corrected build with a higher `versionCode` and the same application/signing identity.

After rollback, record the reason, versions, data impact, operator, timestamps, and follow-up actions.

## 14. Troubleshooting

| Symptom | Likely cause | Correction |
| --- | --- | --- |
| Vercel cannot resolve `@hawassa/demo-data` | Outside-root sources disabled or wrong root | Enable outside-root inclusion and use the documented Root Directory |
| Route refresh returns 404 | SPA fallback not applied | Confirm app `vercel.json` is detected and redeploy |
| Site still uses demo data | Expected current behavior | Web clients are not yet integrated with API/Clerk |
| Browser reports CORS failure | Origin missing/mismatched | Use exact scheme and host; omit paths/trailing slash |
| `/healthz` works but protected routes fail | Health does not check SQL/Clerk | Check migrations, connection, issuer, token, and account provisioning |
| API redirects repeatedly | Proxy scheme not reaching the app | Review provider TLS and forwarded-protocol configuration |
| `account_not_onboarded` | Clerk subject has no account | Provision it; demo seed subjects do not match ordinary users |
| Telegram returns unavailable | Intentional current implementation | Complete provider integration first |
| Android cannot reach localhost | Device networking differs | Emulator uses `10.0.2.2`; physical device needs reachable HTTPS |
| Android Clerk sign-in fails | Key, Native API, or fingerprint mismatch | Compare Gradle input, package, and `signingReport` with Clerk |
| `adb devices` is empty | No authorized device/emulator | Start emulator or authorize USB debugging |
| Migration fails | Network, permission, or schema mismatch | Stop rollout and follow the backup/rollback plan |

## 15. Release record template

```text
Environment:
Release version:
Git commit:
Citizen Vercel deployment:
Staff Vercel deployment:
API revision/artifact:
Database migration:
Database backup/snapshot:
Android versionName/versionCode:
Android SHA-256:
Clerk instance:
Operator:
Reviewer:
Deployment started (UTC):
Deployment completed (UTC):
Smoke-test result:
Known limitations:
Rollback target:
```

## 16. Authoritative references

- [Vercel monorepo projects](https://vercel.com/docs/monorepos)
- [Vercel monorepo FAQ and outside-root source setting](https://vercel.com/docs/monorepos/monorepo-faq)
- [Entity Framework Core migration deployment](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)
- [ASP.NET Core runtime environments](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/environments?view=aspnetcore-10.0)
- [Android command-line builds](https://developer.android.com/build/building-cmdline)
- [Android application signing](https://developer.android.com/studio/publish/app-signing)
