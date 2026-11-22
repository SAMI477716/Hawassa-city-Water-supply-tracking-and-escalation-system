# Decisions and review items

## Implemented defaults

| Decision | Demo implementation | Status |
| --- | --- | --- |
| Case persistence | Shared `Cases` table with kind/category fields and append-only activity records | Implemented default |
| Household access | One optional citizen account per household; one or more properties | Implemented default |
| Branch scope | Staff reads and mutations are constrained to the account's explicit branch | Implemented default |
| Case concurrency | Client submits `expectedVersion`; EF row-version protects writes | Implemented default |
| Demo reporting | Screen and UTF-8 CSV use the same branch-scoped case query | Implemented default |
| Display time | Store UTC; display Africa/Addis_Ababa | Implemented default |
| Web package manager | npm workspaces and `package-lock.json` are authoritative; the unused pnpm workspace was removed to avoid two competing dependency policies | Implemented deviation |

## Open decisions for Dato Odahe / ICT

| Topic | Required decision | Readiness effect |
| --- | --- | --- |
| Phone-only return | Decide returning sign-in and recovery after Telegram enrollment | Blocks phone registration acceptance |
| Ownership evidence | Define accepted claim/transfer evidence and duplicate-household handling | Blocks pilot property linking |
| Delay clock | Confirm start, pause events, thresholds, reviewer, and levels | Demo rule only until approved |
| Reopening/transfer | Confirm authorized roles and citizen-visible rules | Disabled by default |
| Retention scope | Confirm open cases, accounts, audit history, backups, providers, and exports | Blocks pilot retention sign-off |
| Hosting | Select .NET/SQL/private-storage/scheduler provider, budget, and operational owner | Blocks hosted acceptance |
| Localization | Native-speaker review of all Amharic and Sidamo terminology | Blocks localized acceptance |

Review feedback should record reviewer, date, workflow, reproducible case reference/screenshot, proposed change, and disposition.
