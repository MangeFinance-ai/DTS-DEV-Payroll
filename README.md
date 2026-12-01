# DTS-DEV-Payroll — Payroll squad repository

Payroll: rule packs (US and India), pay runs, gross-to-net, approval, ledger posting, payslips, statutory documents and filing readiness.

This repository holds **only** what this squad needs. Other services, production configuration and the master repository are not here, and you don't need them.

## Day 1 (about 30 minutes)

```sh
git clone <DTS-DEV-Payroll URL from your lead>
cd DTS-DEV-Payroll
docker compose up -d
export DATABASE_URL=postgresql://postgres:postgres@localhost:54329/postgres
bash scripts/db-test.sh        # runs the tenant-isolation example: it must pass
python3 scripts/validate_repo.py
```

Then read, in this order:

1. `CLAUDE.md`: the rules (5 minutes)
2. `tasks/INDEX.md`: your stories, in order; open the packet of the one your lead assigned
3. `docs/04-data-models/tables.md` and `rpc-catalog.md`: the data you build on
4. `docs/dependencies.md`: what you wait on from other squads (build against contracts/mocks)
5. The functional specs in `docs/03-functional/`

## How you work

```
packet → contract/mock → migration + functions + tests (cross-tenant and wrong-role denied) → PR + lead review → Core imports → integrate
```

Branch `feat/s<n>/<service>/<story-key>` → PR to `integration/pi1-s<n>` using the template (SEC checklist included). Wiring to the shared DEV database is a separate task, given after review.

## What is where

| Path | Contents |
|---|---|
| `tasks/` | `INDEX.md` + one packet per story (`S<sprint>/<KEY>.md`): scope, acceptance, tasks, prompts |
| `planning/story-crosswalk.csv` | story key ↔ ServiceNow number ↔ branch ↔ merge target ↔ dependencies |
| `contracts/` | `tables.json` and `rpc-catalog.json` (generated); contracts you provide go here |
| `docs/04-data-models/` | Readable table dictionary and function catalog |
| `docs/03-functional/` | Functional specs reused from the existing product |
| `docs/reference/legacy-ui/` | Existing screen/service code, **read-only reference** (does not build here) |
| `docs/06-security-compliance/` | Guardrails A–J and data-protection rules |
| `supabase/migrations`, `supabase/rollbacks` | Your SQL **proposals** |
| `tests/db/` | SQL tests run by `scripts/db-test.sh`; `00_example_tenant_isolation.sql` is the pattern to copy |
| `database/fixtures/` | Local Supabase stub (roles, `auth.uid()`) and synthetic fixtures |

Folder names mirror the master repository so approved work copies across path-for-path. Don't rename them.

## Known gaps — read before relying on a column
1. **The core payroll tables (`wfo_payroll_run`, `wfo_payslip`, `wfo_payslip_earning`, `wfo_payslip_deduction`, `wfo_payroll_component_config`) are in no migration file and not in the structure snapshot.** They are described only in `docs/03-functional/payroll/newPayRollProto/PAYROLL-BUILD-BRIEF.md` and exist in the live database. Core must run the read-only catalog inventory (gate B1) before any story that touches them.
2. Payroll tables currently live in schema `wfo`; the V2 rule is that Books owns payroll execution. Where they end up is a B2 decision, not yours.
3. Rule packs, rates and rule versions are data, approved by a CPA/CA before activation; nothing in this repo is tax advice.
4. Seed data from the legacy repo contained real company payroll and is **not** included. Use synthetic fixtures only.
