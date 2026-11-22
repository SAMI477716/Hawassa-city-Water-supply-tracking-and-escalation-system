# Hawassa Water Service — implementation plan

**Release:** Dato Odahe review demo  
**Build status:** Greenfield  
**Build guide:** Follow Sections 9–15 for concrete implementation contracts and demo defaults.  
**Project target:** 20 May 2027, per the project documents  
**Pilot readiness authority:** Hawassa Water Supply and Sewerage ICT Head Office

## 1. Release scope and decision status

Deliver a citizen website, a native citizen Android app distributed as a downloadable debug APK, a staff website, and one shared API. Run the demo on synthetic water-service records. Dato Odahe staff will comment on proposed forms, workflows, permissions, and reports. ICT Head Office determines pilot readiness after reviewing the demo and test evidence.

| Confirmed direction | Implementation consequence |
| --- | --- |
| Dato Odahe review demo | Seed Dato Odahe as the operating branch and all six branches for future coverage. Use a second branch in access tests. |
| One login account per household, with multiple homes linkable | Model account, household, and property separately. Each case identifies its service property and retains a branch and location snapshot. |
| Clerk email sign-in and Telegram codes for phone registration | Prove both identity flows on web and Android before building the rest of onboarding. |
| Amharic, Sidamo, and English | Provide a language selector and localized journeys for all three apps. Schedule native-speaker review. |
| Vercel hosting and downloadable debug APK | Deploy both web frontends to Vercel. Publish the APK separately as a versioned, controlled download. |
| Demo report export and 90-day retention | Build and test a scoped export and a scheduled demo-data purge. Confirm how the 90-day clock and provider retention apply before pilot sign-off. |

Support new connection, meter inspection, meter replacement, and reconnection. Support service delay, unusual meter reading, payment discrepancy, and other service complaints. Allow stand-alone complaints, complaints linked to a service request, staff-entered walk-ins, and follow-up on requests and complaints. The feature boundary is case tracking. Sewerage workflows, payment processing, bank integration, bill generation, monthly meter reading, and inventory management are deferred.

In this plan, **demo proposals** are configurable examples for Dato Odahe review. Capture feedback as a decision with the reviewer, date, affected workflow, proposed change, and disposition. Use screenshots and case references to make feedback reproducible. Team assignments, actual milestone dates, backend hosting, and unresolved enterprise rules are recorded as dependencies.

## 2. Architecture and repository

| Component | Implementation |
| --- | --- |
| Citizen web and staff web | Separate React and Tailwind entry points and Vercel projects. Share UI primitives and the API contract where useful. Keep citizen and staff navigation and permissions distinct. |
| Citizen Android | Kotlin and Jetpack Compose. Use the same API as web, with localized resources, secure session handling, and tests on representative devices. |
| API | ASP.NET Core Web API with OpenAPI, Clerk session validation, domain rules, background jobs, and role, branch, household, and property authorization. |
| Persistence | SQL Server, EF Core migrations, and private file storage. Store case evidence outside the database with an authorized metadata record and cleanup lifecycle. |
| Source control and CI | Proposed single GitHub repository with separate API, citizen web, staff web, and Android build directories. Validate each build, test migrations on disposable SQL Server, and publish the debug APK as a versioned build artifact. |

Use independent development and hosted demo environments. Keep API and database credentials out of browser and APK builds. Restrict allowed web origins, require HTTPS, and configure demo and Vercel preview deployments so they use their intended API and Clerk environments.

**Hosting decision:** Vercel does not list ASP.NET Core among its official function runtimes. Use Vercel for the web apps and provision a separate .NET-capable API host, SQL Server, private file storage, and a scheduler. Provider, budget, and operational owner are open. Prove public HTTPS from both web deployments and a physical Android device early. [Vercel runtimes](https://vercel.com/docs/functions/runtimes)

## 3. Identity, household, and property design

1. **Email sign-in.** Use Clerk on React and the native Clerk Android SDK. Proposed demo method: email verification codes so the experience can be tested consistently on both platforms. The API validates Clerk tokens and maps their subject to a local account. Keep roles, branch scope, and household ownership in SQL Server. Staff use provisioned accounts and explicit role grants. [Clerk Android authentication](https://clerk.com/docs/android/reference/native-mobile/auth)
2. **Phone registration.** Prototype a server-side Telegram Gateway challenge. Normalize the number to E.164, get consent, bind the challenge to the registration attempt, apply expiry and resend/attempt limits, and consume successful verification once. Telegram delivery depends on the number being registered with Telegram. Provide a clear error and the Clerk email route if delivery is unavailable. [Telegram Gateway API](https://core.telegram.org/gateway/api)
3. **Clerk session after Telegram verification.** Prototype provisioning or retrieving a uniquely mapped Clerk citizen identity and exchanging verified enrollment for a short-lived, single-use Clerk sign-in ticket. Prove the flow in the chosen Clerk instance on both clients, including duplicate registration, interrupted signup, and later access for phone-only accounts. Present returning phone sign-in and recovery to the team as an open decision. Require a demonstrated re-entry path before declaring phone registration complete. Keep code values, tickets, and provider credentials out of logs and analytics. [Clerk sign-in tokens](https://clerk.com/docs/reference/backend/sign-in-tokens/create-sign-in-token)
4. **Households and homes.** Give each household at most one login account. Link one or more property records to it. Keep property address, branch, and applicable water customer identifiers on the property or its service relationship. A new connection can start without a customer number. Enforce account and identifier uniqueness where verified, and enforce household ownership in the API. Confirm whether enterprise identifiers are globally unique or branch-scoped.
5. **Walk-ins and linking.** Allow authorized staff to create a household/property record and enter a case without creating a login for the citizen. Proposed demo: a review queue with seeded evidence lets an authorized staff member approve a claim or an additional property link, with changes audited. Test denied claims, conflicting ownership, and parallel link attempts. Ask Dato Odahe what evidence transfers ownership and what constitutes a duplicate household.

## 4. Data model and API contract

Revise the preliminary SQL schema before the first migration. Preserve the case, history, milestone, assignment, attachment, escalation, notification, and audit concepts. Add household and property entities and move the water customer number out of the user row. Use Clerk identity references in place of app-managed password, password reset, and session token tables. Keep Telegram challenges separate and short-lived. Validate the revised ERD against new connections without account numbers, multiple homes, walk-ins, and branch restrictions.

| API area | Initial contract work |
| --- | --- |
| Identity and onboarding | Current account, Telegram challenge start and verification, household onboarding, property list and link request, and staff review of a link. |
| Requests and complaints | Category definitions, case submission and detail, authenticated reference lookup, paginated history, linked complaints, and case evidence. |
| Staff case management | Branch queue, walk-in entry, acceptance, requests for information and responses, assignments, milestone actions, visibility-controlled updates, and closure. |
| Escalation and inbox | Follow-up submission, reviewer queue, assignment and resolution, notification list and read state. |
| Reports and configuration | Permission-scoped dashboard, overdue cases, export, and authorized demo configuration. |

Specify request and response schemas, stable error codes, permissions, pagination, retry behavior, and concurrency rules in OpenAPI. Use backend-generated unique references and idempotent submission; create the case and initial history atomically. Restrict attachment access through the parent case and validate file content and limits. Maintain an audit actor for staff-entered cases and record status, assignment, and configuration changes. Test simultaneous actions on a single case. Store timestamps consistently and present reports using the selected display time zone.

## 5. Work packages and exit criteria

| Sequence | Build work | Exit criterion |
| --- | --- | --- |
| **1. Foundation and technical proofs** | Set up repo, CI, environments, Clerk, Telegram proof, SQL Server, and hosted staging connectivity. Draft the revised ERD and OpenAPI. Set up language resources in React and Android. | Email and Telegram enrollment paths demonstrated or blockers logged; physical phone can reach staging; migrations run cleanly from an empty database. |
| **2. First end-to-end case** | Use new connection as the first slice. Build onboarding, property selection, application and attachment, staff queue, citizen-visible progress, and reference lookup. | One case submitted from each citizen client can be reviewed in staff web and tracked from both citizen surfaces. Cross-household and cross-branch requests are denied. |
| **3. Services, complaints, and walk-ins** | Add the other three service categories, four complaint categories, walk-in capture, linked and stand-alone complaints, staff response and closure, and property claim review. | All categories work end to end with synthetic evidence; case history records each decision; staff-only notes stay restricted. |
| **4. Escalations, reports, and retention** | Add configurable overdue rules, escalation queue, in-app notifications, CSV export, and scheduled retention. | Threshold boundaries, authorized exports, review routing, retry behavior, and purge behavior pass on synthetic fixtures. |
| **5. Localize, deploy, and review** | Complete Amharic, Sidamo, and English review. Deploy both Vercel sites and the shared API, publish the downloadable APK, and run Dato Odahe review and ICT handoff. | Install the APK on a clean device, verify all three surfaces in all three languages, and submit defects, feedback, and readiness evidence to ICT Head Office. |

Assign a named owner and reviewer to each package at kickoff. After the shared API contracts are versioned, citizen web and Android can implement the same journeys in parallel while staff web develops the case queue. Use mocks for UI work with unfinished endpoints. Reconcile them against the real API before acceptance. Schedule dates after team availability and any interim adviser milestones are known.

## 6. Demo workflow and interface behavior

Use a common review sequence for the demo: **Submitted → Under review → Assigned or awaiting information → Work or investigation in progress → Verified or resolved → Closed**. Supply category milestones as fixtures for the walkthrough. Show these transitions as proposed and collect Dato Odahe comments about roles, required fields, fee-confirmation milestones, inspection outcomes, rejection and reopening, and citizen-visible explanations.

- **Citizen web:** Landing and sign-in, household and property selector, case and complaint forms, upload, confirmation/reference, case history and detail, follow-up, and notifications. Make all flows usable at mobile web widths.
- **Android:** Match the same core journeys. Preserve unsent form input across ordinary interruptions where practical, show upload progress, and retry with a stable submission identifier. Check form state after backgrounding, session expiry, and a lost response.
- **Staff web:** Branch dashboard, case and complaint filters, details, walk-in entry, assignments, internal and citizen-visible updates, property claims, escalation review, and demo report export.
- **Delay demo:** Use seeded rules and cases to show an overdue item and a citizen follow-up. Store submission and acceptance times and show the configured clock and threshold in staff views. Get feedback on clock start, pauses, responsible reviewer, eligibility, and escalation levels.
- **Localization:** Externalize navigation, labels, validation messages, and public status names. Return stable codes from the API, with human-entered notes displayed as entered. Verify Ethiopic script rendering and text expansion on desktop and Android, and have speakers review Amharic and Sidamo terminology.

## 7. Demo report export and data retention

**Report proposal:** Export a UTF-8 CSV from staff reporting using the current date, branch, type/category, status, and overdue filters. Use a single server-side query scope for the screen and the export. Include reference, case type and category, branch, submission and acceptance timestamps where available, current status, overdue indicator, and resolution timestamp where available. Exclude contact details, addresses, internal notes, and evidence. Apply export permission and branch scope in the API, record the export event, and neutralize formula-like cells. Compare counts and values against the filtered dashboard and open the file with Amharic and Sidamo sample text.

**90-day retention:** Implement a configurable 90-day demo policy with a scheduled, retryable purge and a run summary. Proposed case clock for review: count from closure; expire abandoned drafts and temporary uploads through a separate cleanup rule. ICT must confirm the clock for open cases and the 90-day treatment of account/profile data, audit history, provider data, backups, and already-downloaded exports. Include case histories, evidence, notifications, and server-side exports in the retention inventory. Test age boundaries by advancing a test clock. Verify associated files are inaccessible after purge, and define how expiry is reapplied after restoring a backup. Treat provider settings and locally downloaded CSV handling as review items.

## 8. Release verification and handoff

- Run unit tests for workflow transitions, idempotency, overdue calculation, and retention. Run API/SQL integration tests for migrations, permissions, concurrent submissions, property linking, and cross-branch access.
- Run web and Android acceptance scenarios for household onboarding, multiple homes, four services, four complaint categories, walk-in ownership, private uploads, citizen-visible progress, escalation, and notifications. Exercise Telegram failure, expired or reused codes, flaky networks, and alternate-language UI.
- Verify synthetic seed/reset scripts, health checks, monitoring, migration rollback or recovery, and restoration of the database and attachments. Keep test account contact details separate from synthetic service records; use approved tester-owned contacts for delivery checks.
- Build and smoke-test the debug APK against the hosted demo API. Publish it with version, build identifier, checksum, install instructions, and a controlled download link. Confirm updates install as expected on approved test devices.
- Give Dato Odahe reviewers a short script using seeded accounts, sample reference numbers, and a way to record comments. Include a full new connection, a stand-alone payment complaint, a second home, a walk-in claim, an overdue escalation, and a scoped report export.
- Give ICT Head Office the build identifiers, deployment URLs, test results, open decisions, reviewer comments, retention results, and operational owner details. Record ICT's readiness decision separately from the Dato Odahe demo review.

## 9. Repository scaffold

Use a GitHub monorepo named `hawassa-water-service`. The name and layouts below are proposed implementation defaults. The two Vercel projects build from the same repository and publish different web apps.

```text
hawassa-water-service/
  README.md                         # prerequisites, bootstrap, test and demo commands
  IMPLEMENTATION_PLAN.md             # copy this document into the repository
  .editorconfig
  .gitignore
  .env.example                       # variable names and safe placeholders
  .github/
    workflows/
      api-ci.yml
      web-ci.yml
      android-ci.yml
      demo-release.yml
  package.json                       # scripts for the JavaScript workspace
  pnpm-workspace.yaml
  pnpm-lock.yaml
  global.json                        # pinned .NET SDK
  HawassaWaterService.sln
  apps/
    citizen-web/
      package.json
      vercel.json
      index.html
      vite.config.ts
      src/
        main.tsx
        app/{App.tsx,router.tsx,providers.tsx}
        routes/{public,citizen}/
        features/{auth,household,properties,requests,complaints,tracking,escalations,inbox}/
        components/
        locales/{en,am,sid}/
        styles/
      tests/{integration,e2e}/
    staff-web/
      package.json
      vercel.json
      index.html
      vite.config.ts
      src/
        main.tsx
        app/{App.tsx,router.tsx,providers.tsx}
        routes/
        features/{auth,dashboard,queue,case-detail,walk-ins,property-claims,escalations,reports,configuration}/
        components/
        locales/{en,am,sid}/
        styles/
      tests/{integration,e2e}/
    android/
      settings.gradle.kts
      build.gradle.kts
      gradlew
      gradle/libs.versions.toml
      app/
        build.gradle.kts
        src/main/
          AndroidManifest.xml
          java/et/hawassawater/citizen/
            MainActivity.kt
            app/{HawassaApp.kt,AppNavHost.kt,AppContainer.kt}
            core/{network,auth,localization,designsystem}/
            data/{remote,repository,drafts}/
            feature/{auth,home,household,properties,requests,complaints,cases,escalations,inbox,settings}/
          res/{values,values-am,values-sid}/
        src/test/
        src/androidTest/
  packages/
    api-client/                      # generated TypeScript types and shared HTTP client
    ui/                              # shared form and feedback primitives
    locale-data/                     # locale IDs, shared terms, status and error message keys
  services/
    api/
      src/
        Hawassa.Api/
          Program.cs
          Endpoints/{Auth,Households,Properties,Cases,Staff,Escalations,Notifications,Reports}/
          Middleware/
          Contracts/
        Hawassa.Application/
          Features/{Identity,Households,Cases,Escalations,Notifications,Reports,Retention}/
          Authorization/
          Ports/
        Hawassa.Domain/
          {Identity,Properties,Cases,Organization,Escalations}/
        Hawassa.Infrastructure/
          Persistence/{Configurations,Migrations,Seed}/
          {Clerk,Telegram,FileStorage,Jobs,Observability}/
      tests/
        Hawassa.UnitTests/
        Hawassa.IntegrationTests/
  contracts/
    openapi/hawassa.v1.json
    examples/
  infra/
    compose.yaml                     # local SQL Server and private file storage
    api/Dockerfile
  scripts/
    bootstrap-demo
    reset-demo
    sync-contracts
    publish-demo-apk
  docs/
    decisions.md
    workflow-matrix.md
    role-matrix.md
    demo-script.md
    deployment.md
    retention.md
```

Braces indicate sibling files or directories. Use a supported, pinned toolchain in each lockfile or SDK config. For the web workspace, use TypeScript, Vite, React Router, and Tailwind. Give each frontend an independent production build and configure its Vercel SPA fallback for direct route loads. Generate web types from the committed OpenAPI document. Keep Android DTOs and error handling checked against the same contract. Add a CI check that changes to the API do not leave committed contracts or generated types stale.

**Dependency rules.** The API layer maps HTTP requests to application use cases. The application layer owns authorization decisions and transactions. The domain layer owns data invariants and state transitions. Infrastructure implements EF Core persistence and provider integration. On web, route components compose feature views, and features call the shared typed client. On Android, screens render state from feature ViewModels and call repositories for remote or draft data. Keep role checks, overdue calculations, export filters, and status transitions authoritative in the API.

## 10. Screen and navigation inventory

| App | Required routes or destinations |
| --- | --- |
| Citizen web public | `/` welcome and service catalog, `/sign-in`, `/register`, `/register/phone`, and Clerk callback as required |
| Citizen web authenticated | `/home`, `/properties`, `/properties/link`, `/requests/new`, `/complaints/new`, `/cases`, `/cases/:reference`, `/cases/:reference/respond`, `/cases/:reference/follow-up`, `/notifications`, `/settings` |
| Staff web | `/sign-in`, `/dashboard`, `/cases`, `/cases/:reference`, `/walk-ins/new`, `/property-claims`, `/escalations`, `/escalations/:id`, `/reports`, `/configuration` |
| Android | Welcome, sign-in, registration, Telegram challenge, home, properties, property link, request form, complaint form, submission receipt, case list, case detail, respond, follow-up, inbox, settings |

Use the PDF mockups as visual direction: a light citizen interface with service cards and a progress timeline, a staff workspace with persistent navigation and filterable tables, and a touch-friendly citizen Android experience. Use consistent blue and teal accents, readable Ethiopic-capable typography, labeled inputs, and visible keyboard focus. Preserve locale, search, and filters where appropriate. Every data screen needs loading, empty, loaded, and recoverable error states. Forms need field errors, upload errors, and a successful receipt. The receipt displays and allows copying the case reference. Show disabled actions only when explaining prerequisites helps the user.

The case detail page shows category, property, reference, status, visible timeline, open requests for information, and eligible follow-up actions. The staff case detail also shows assignment, evidence, review actions, milestones, internal notes, and authorized audit information. Citizen responses use a single linked thread for the current request for information. Android uses online submission with local draft recovery. Clear drafts on sign-out or after confirmed submission according to documented device storage behavior.

## 11. Database implementation contract

Use stable internal IDs and separate citizen-readable references. Index case branch/status/submission time, household/submission time, assigned staff, notification recipient/unread state, and each purge cutoff. Persist audit and timeline timestamps in UTC and show Addis Ababa time in the demo UI and report. Use EF Core concurrency tokens for changeable cases and escalations. A verified login links to a household; a household can exist without a login for walk-ins.

| Record group | Minimum fields and invariants |
| --- | --- |
| Accounts and access | Account ID, unique Clerk subject, display name, account kind, active state. Staff branch and role grants are explicit. Role-permission grants use stable codes. A household's linked login is unique when present and can only be a citizen account. |
| Branch, household, property | Branch code/name/active; household ID and optional citizen login; property ID, household FK, branch FK, location/address, optional water customer number. Never infer ownership from address or customer number alone. |
| Property claims | Claimant account/household, target or proposed property, evidence pointer, state, reviewer, decision note and time. A rejected claim makes no ownership change. Concurrent approvals cannot link the same property to competing households. |
| Service and complaint categories | Stable code, localized name key, form definition version, active state. Keep old form versions readable for existing records. |
| Case | Case ID, unique reference, case kind, category, household, property, branch, location snapshot, optional related request, submitter/source, description, category details, current status, timestamps, and version. Validate that a complaint's related request belongs to the same household and proposed service property. |
| Case activity | Append-only status and milestone history, assignments, progress notes, evidence metadata, information requests and responses. Store actor, date, visibility, and rationale where applicable. Only one open information request per case in the demo. |
| Escalation and delay | Parent case, reason, initiating actor, status, reviewer, response, and timestamps. Versioned delay configuration records scope, clock start, threshold, and active dates. |
| Notifications and operations | Recipient, event type, case pointer, read time. Record audit events, idempotency keys, temporary upload expiry, short-lived verification attempts, and job run results. Avoid logging personal data, credentials, or uploaded contents. |

The existing schema proposes separate service request and complaint tables. Choose a **shared Case table** as the demo implementation default to simplify queues, histories, access, and attachment ownership. Store kind-specific category details under a validated schema. Use SQL constraints and application checks for valid kind/category combinations. Keep citizen-visible explanations separate from internal notes in both read DTOs and report projections. Generate case references using distinct request and complaint prefixes with an atomic sequence. Treat the reference as an identifier for authorized lookup.

## 12. API endpoints and conventions

All endpoints below sit under `/api/v1`. Use bearer sessions from Clerk and server-side policy checks. Return standard problem details with stable error codes and field errors. Paginate list responses using documented page parameters and a stable secondary sort. Use the case version on mutable case actions and require a client-generated idempotency key on submission. Retry with the same key for the same payload. Reject reuse for a different payload. Responses return the saved reference and current status.

| Endpoint | Purpose and access |
| --- | --- |
| `GET /me`, `PATCH /me/preferences` | Account, permitted actions, language preference |
| `POST /auth/telegram/challenges`, `POST /auth/telegram/challenges/{id}/verify` | Phone enrollment proof; issue Clerk ticket only after a valid one-time challenge |
| `POST /households`, `GET /properties`, `POST /property-claims` | Citizen household onboarding and property management |
| `GET /catalog/categories` | Enabled service and complaint definitions and field metadata |
| `POST /cases`, `GET /cases`, `GET /cases/{reference}` | Create a case; list and retrieve within authorized scope |
| `POST /uploads`, `GET /cases/{reference}/attachments/{id}` | Stage an authorized upload; retrieve after checking case ownership or staff permissions |
| `POST /cases/{reference}/information-responses`, `POST /cases/{reference}/escalations` | Citizen responses and follow-ups on an owned case |
| `GET /notifications`, `PATCH /notifications/{id}` | Inbox and recipient-only read state |
| `POST /staff/walk-ins`, `GET /staff/cases` | Staff-created walk-in and filtered staff queue |
| `POST /staff/cases/{reference}/actions` | Accept, request information, assign, record milestone, publish update, resolve, reject, close, or reopen if configured |
| `GET /staff/property-claims`, `POST /staff/property-claims/{id}/decision` | Permission-scoped claim review |
| `GET /staff/escalations`, `POST /staff/escalations/{id}/actions` | Reviewer queue and audited review actions |
| `GET /staff/reports/summary`, `GET /staff/reports/cases.csv` | Dashboard and scoped export using the same query filters |
| `GET /staff/configuration/delay-rules`, `PUT /staff/configuration/delay-rules/{id}` | View and change versioned demo configuration with separate permissions |

For case creation the request has `kind`, `categoryCode`, `propertyId`, `description`, `details`, optional `relatedRequestReference`, and staged `attachmentIds`. Source, owner, reference, status, branch, and actor come from validated server context. Bind staged uploads to their uploader, consume them at case creation, and clean up abandoned files. The staff walk-in endpoint receives the target household/property and equivalent case fields and logs who acted on the citizen's behalf. For reports, apply authorized scope before evaluating filters and counts.

## 13. Seeded demo rules for Dato Odahe review

Use the following proposed rules to make the demo runnable. Keep seeded rules separate from live enterprise configuration and identify them as proposals in the staff UI and review script.

| Case category | Demo intake and milestone examples |
| --- | --- |
| New connection | Property address, contact and description, optional illustrative document; review, survey/technical assessment, documentation or payment confirmation, assignment, work, technical verification, closure. |
| Meter inspection | Existing property and meter/customer identifier where available, observed issue, optional photo; review, assignment, inspection outcome, closure or a separately recorded replacement request. |
| Meter replacement | Existing property, meter/customer identifier where available, reason and optional evidence; review, document confirmation, assignment, replacement and verification. |
| Reconnection | Existing property, disconnection reason if known, identifier and optional evidence; review, assessment, assignment, reconnection and verification. |
| Service delay | Description and optional related service reference; review, investigation, update and resolution. |
| Unusual meter reading | Property, reading or bill context when available, optional example meter photo; review, investigation and resolution. |
| Payment discrepancy | Property, transaction date and receipt reference if available, optional synthetic receipt; review, recorded investigation and closure. |
| Other complaint | Property, subject and description, optional evidence; review, investigation and resolution. |

For seeded demo roles, Customer Service Head handles intake, walk-ins, information requests and closure. Technical Service Head assigns technical work and records verification. A Branch Manager monitors the branch and reviews escalations. An assigned technician may record permitted progress on assigned cases if enabled. Head-office reviewers can see authorized cross-branch summaries. System administrators manage account and configuration grants. Restrict branch-scoped actions and audit changes to role grants. These assignments are review fixtures.

Seed at least one case per category, one household with two homes, a competing household, a walk-in claim, a pending information request, an overdue case, and an escalation at each demonstrated review stage. Use a short configured threshold only in demo fixtures to demonstrate delay behavior. Default proposed escalation route is Customer Service Head review followed by Branch Manager review when referred. Use an in-app notification event for each published status, request for information, follow-up action, and closure. Deduplicate event delivery on retried mutations.

## 14. Build instructions for an implementation agent

1. Start with the scaffold, local dependencies and environment examples. Add repository commands for local infrastructure, migrations, seed/reset, API run, web dev/build/test, and Android debug build. Document actual commands in README once each works.
2. Implement and test the Clerk and Telegram proofs. Record whether phone-only users can return and recover access. Keep real provider credentials and tester contacts out of the repo. Use test adapters for repeatable CI with fail-closed provider configuration on hosted demo builds.
3. Write the EF Core model, migrations, seeds, and first OpenAPI snapshot. Build the new-connection slice end to end through staff web, citizen web, and the Android native app before extending forms.
4. Complete each work package in Section 5. Implement feature routes, useful error states, translations, API calls, and tests together. Update OpenAPI and the decision log in the same change when behavior changes.
5. Deploy and verify the hosted demo. Configure expected environment values for web publishable Clerk keys and API URL; API issuer and server credentials, Telegram Gateway and SQL Server configuration, storage credentials, origins and scheduler; and Android demo API URL and publishable Clerk config. Build and publish a debug APK with a stable demo signing strategy for updates.
6. A package is complete when the README command works from a clean checkout, CI passes, the feature uses actual demo persistence with representative data, access tests cover denied as well as allowed paths, the three locales are usable, and a reviewer can reproduce the outcome. Record provider or hosting blockers with the exact capability and affected acceptance criterion.

### Minimum release acceptance matrix

| Scenario | Observable result |
| --- | --- |
| Citizen signs in with email on both clients | Same household and linked homes appear; a second household cannot retrieve the cases or evidence. |
| Citizen completes phone registration | A Telegram challenge verifies once and leads to a valid Clerk session. Expired, reused, unknown and unavailable-number cases are handled; returning access is demonstrated before readiness. |
| Citizen submits after an interrupted connection | Form recovers where supported, repeat delivery produces a single case and reference, and the case appears in both client histories. |
| Citizen selects each of the four services and four complaint categories | Correct fields appear, server validates them, and staff can process each demo workflow from intake to documented outcome. |
| Staff handles a walk-in, property claim and information request | Actor and decision history are recorded; ownership changes only after authorized review; citizen response appears in the right case. |
| Branch manager exports a filtered report | CSV matches dashboard scope and filter results, excludes private data, and renders Amharic and Sidamo text. |
| Overdue and retention jobs run against a controlled clock | Due and overdue boundaries behave as configured; aged demo records and evidence are purged according to the configured demo policy; retry succeeds without duplicate side effects. |
| Clean device installs debug APK and opens the Vercel sites | Hosted staging works over HTTPS, all three locales are selectable, and the demo script completes with synthetic data. |

## 15. Demo implementation defaults

These defaults make the demo reproducible and should be reviewed with Dato Odahe. Allow configuration for rules the enterprise is expected to change.

- **Case form validation.** Require property, category, and description for every case. For a new connection, require a service address on the property and a contact number on the submission. For other services, accommodate a missing customer or meter number in demo scenarios where enterprise records are unavailable. Complaint details and evidence are optional unless the selected seeded category explicitly requires them. Start with JPEG, PNG, and PDF evidence. Proposed limits are three files and 5 MiB per file. Enforce limits in the API and test rejected files.
- **Case action contract.** Use the stable actions `accept`, `request_information`, `assign`, `record_milestone`, `publish_update`, `resolve`, `close`, and `reject`. Each accepts `expectedVersion` and action-specific data. Use `submitted` → `under_review` → `assigned` → `in_progress` → `resolved` → `closed` as the default success path. An authorized request for information records the previous status and changes the case to `awaiting_information`; a valid response restores the previous status and alerts the responsible staff. Closure and rejection require a citizen-visible explanation. Document allowed transitions and permissions in the contract. Keep reopening and case transfer disabled until explicitly configured.
- **Follow-up demo.** Seed one case that is overdue and one eligible unresolved case. Allow one open escalation per case. An authorized reviewer can acknowledge, refer, and resolve it. A resolved follow-up leaves the original case status unchanged. Keep official deadlines and escalation paths open for review.
- **Bootstrap configuration.** Use `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY` in each web app. Set Android demo `API_BASE_URL` and the Clerk publishable key from Gradle configuration. In the API use `ConnectionStrings__Hawassa`, `Clerk__Issuer`, `Clerk__SecretKey`, `Telegram__GatewayToken`, `Storage__Container`, `Cors__AllowedOrigins`, and `Retention__CaseDays`. Set actual storage credentials through the host's secret mechanism. Keep a checked-in example for safe local configuration.
- **Local and CI commands.** From the repo root use `docker compose -f infra/compose.yaml up -d`, `dotnet build HawassaWaterService.sln`, `dotnet test HawassaWaterService.sln`, `pnpm install --frozen-lockfile`, `pnpm --filter citizen-web build`, `pnpm --filter staff-web build`, and `cd apps/android && ./gradlew testDebugUnitTest assembleDebug`. Set frontend package names to match these filters. Run integration migrations against an isolated SQL Server database. Document how an operator runs and verifies deployment migrations independently of starting the API.
- **APK download.** Publish the CI build artifact to an approved download location and link it from the hosted demo for intended reviewers. Keep the Android package ID and demo signing key stable across published builds. Protect the signing key and publish only test-data builds under this channel.

## Project references

- *PRD Questions and Answers — Water Service Request Tracking Project*, version 1.0
- *Figma Design for FYP*, citizen web, staff web, and Android mockups
- *Hawassa Water Service Database Schema*, proposed logical design
- *Field Data Collection Report*, branch roles and current workflows
- *Final-Year Project Chapters 1 and 2*, proposed scope and schedule
