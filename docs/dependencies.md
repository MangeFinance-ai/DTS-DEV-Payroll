# Dependencies on other squads — DTS-DEV-Payroll

Each row is a story outside this squad that one of ours needs. Until it is Done, build against its contract and a mock (contract-first). Core publishes the contracts.

| Upstream story | Title | Owner | Sprint | Needed by (our stories) |
|---|---|---|---|---|
| `STRY0010021` | Validate development schema and sanitized baseline | Core (master repo) | S1 | `STRY0010018` |
| `STRY0020068` | Books setup guide and country tax configuration | DTS-DEV-Platform | S1 | `STRY0020071` |
| `STRY0010038` | US employee profile and restricted fields | DTS-DEV-People | S2 | `N-PAYRULE` |
| `STRY0010039` | India employee profile and restricted fields | DTS-DEV-People | S2 | `N-PAYRULE` |
| `N-DOC` | Central documents and compliance catalog | DTS-DEV-Platform | S2 | `N-TAXDOC` |
| `STRY0010031` | Secure employee document storage | DTS-DEV-Platform | S2 | `N-TAXDOC` |
| `STRY0020072-S2` | Employee onboarding, activation and secure sign-in — Sprint 2 integration & evidence | DTS-DEV-People | S2 | `STRY0020071-S2` |
| `N-SEED` | COA, accounting books, calendars and seed packs | DTS-DEV-Platform | S2 | `STRY0020071-S2`, `N-PAYRULE` |
| `N-GL` | Shared accounting engine and posting integrity | DTS-DEV-Books | S2 | `N-PAY` |
| `N-TAX` | Effective-dated US sales/use and India GST/TDS setup | DTS-DEV-Books | S2 | `N-PAYRULE` |
| `N-TIME` | Leave, time and payroll/billing handoff | DTS-DEV-People | S3 | `N-PAY` |
| `N-OUTBOX` | Durable event outbox and n8n runtime | Core (master repo) | S3 | `N-PAY` |
| `STRY0010030` | Prefill eligible timesheet days | DTS-DEV-People | S3 | `N-PAY` |
