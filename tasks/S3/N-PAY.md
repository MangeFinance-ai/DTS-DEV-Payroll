# N-PAY — Gross-to-net, payroll approval and ledger posting

| Field | Value |
|---|---|
| Story key (= ServiceNow number = branch suffix = PR title prefix) | `N-PAY` — CREATE in ServiceNow first, then record the number |
| Sprint · points | S3 · 8 (1 point = 6 hours) |
| Service · lane | payroll · Books Payroll |
| Branch → merge target | `feat/s3/payroll/n-pay` → `integration/pi1-s3` |
| Integration gates | G6 |
| Epic · theme | Payroll processing, settlement & payslips · Time to pay |
| Execution order · wave | 83 · S3.03 |

> ⚠️ 8 points is above the squad's 3-point story limit. Ask your lead which tasks to take first; do not start the whole story as one unit.

## Depends on

| Story | Title | Owner | Sprint | Handling |
|---|---|---|---|---|
| `N-GL` | Shared accounting engine and posting integrity | DTS-DEV-Books | S2 | ↗ other squad: use its contract/mock |
| `STRY0020071-S2` | Payroll home, run stages and first-run configuration — Sprint 2 integration & evidence | DTS-DEV-Payroll | S2 | same squad |
| `N-TIME` | Leave, time and payroll/billing handoff | DTS-DEV-People | S3 | ↗ other squad: use its contract/mock |
| `N-PAYRULE` | US and India payroll rule packs | DTS-DEV-Payroll | S3 | same squad |
| `STRY0010030` | Prefill eligible timesheet days | DTS-DEV-People | S3 | ↗ other squad: use its contract/mock |
| `STRY0010034` | US payroll golden test pack | DTS-DEV-Payroll | S3 | same squad |
| `STRY0010035` | India payroll golden test pack | DTS-DEV-Payroll | S3 | same squad |
| `N-OUTBOX` | Durable event outbox and n8n runtime | Core (master repo) | S3 | ↗ other squad: use its contract/mock |

## Description and scope

As a Payroll preparer, I want gross-to-net, payroll approval and ledger posting, so the corresponding Druthion business workflow is reliable and secure.

IMPLEMENTATION: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.

DEPENDENCIES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
THEME: Time to pay | EPIC: Payroll processing, settlement & payslips | FLOW: 2/3 | SPRINT: 3
TASKS: N-PAY-T01 — Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and led...
N-PAY-T02 — Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and ledger posting
N-PAY-T03 — run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement: Gro...
N-PAY-T04 — Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting
N-PAY-T05 — Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and led...

GUARDRAILS: Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes.

EXECUTION / HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
BRANCH: feat/s3/books/n-pay → integration/pi1-s3
READ: V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.

V4.1 MICROservices — V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

## Acceptance criteria

US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Integration / scope acceptance: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

V4.1 ACCEPTANCE — US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

## Handoff / completion boundary

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

## Architecture reference

V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.

V4.1 Microservices Interface and Role Privilege Plan, section 7; service ownership, contracts and deployment.

## What to study

R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

## Learning references

https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions

R49 — https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
R50 — https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-patterns.html

## Claude implementation prompt

Implement N-PAY — Gross-to-net, payroll approval and ledger posting only after dependencies pass. Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. Acceptance: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return implementation plan, exact existing/new objects, UI states where relevant, seed changes, test evidence and blockers.
Use updated dependency gate: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035. G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6. and https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions. Return source-based notes, exact contracts, negative cases and PR evidence.

V4.1 OVERRIDES EARLIER ARCHITECTURE/BRANCH/ENVIRONMENT INSTRUCTIONS.
Branch: feat/s3/payroll/n-pay → integration/pi1-s3
Prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX
V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Acceptance: US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

## Tasks

| Task | Type | Title | Predecessors |
|---|---|---|---|
| `N-PAY-T01` | Spike | Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and led... | N-GL;N-PAYRULE;N-TIME;STRY0010030;STRY0010034;STRY0010035;STRY0020071-S2 |
| `N-PAY-T02` | Development | Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and ledger posting | N-PAY-T01 |
| `N-PAY-T03` | Development | run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement: Gro... | N-PAY-T02 |
| `N-PAY-T04` | Test | Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting | N-PAY-T03 |
| `N-PAY-T05` | Documentation | Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and led... | N-PAY-T04 |

### N-PAY-T01 — Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-

**Implementation instructions.** OUTCOME: Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting
STORY: Gross-to-net, payroll approval and ledger posting
SCOPE: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.
TASK INSTRUCTIONS: Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code.

DEPENDENCIES: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
PLANNED PREDECESSOR: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035

REVISED STORY GATES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
LEARNING: Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions

V4.1 TASK UPDATE — Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Done when.** Evidence for Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting; applicable cases: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Apply story integration scope: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

**Reading and expected knowledge.** Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

**Cross-module handoff.** G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Claude prompt.** Claude Code — N-PAY-T01 / Inventory exact existing implementation and approve design for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting. Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code. Use this scope: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. For this task, demonstrate: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.; Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
Respect updated story dependencies and handoff: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Branch feat/s3/books/n-pay; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-pay → integration/pi1-s3. Story prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX.
Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

### N-PAY-T02 — Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and led

**Implementation instructions.** OUTCOME: Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and ledger posting
STORY: Gross-to-net, payroll approval and ledger posting
SCOPE: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
PLANNED PREDECESSOR: N-PAY-T01

REVISED STORY GATES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Done when.** Evidence for Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and ledger posting; applicable cases: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Apply story integration scope: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

**Cross-module handoff.** G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Claude prompt.** Claude Code — N-PAY-T02 / Use existing payroll stages, approved time/leave, compensation and rule versions: Gross-to-net, payroll approval and ledger posting. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. For this task, demonstrate: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
Respect updated story dependencies and handoff: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Branch feat/s3/books/n-pay; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-pay → integration/pi1-s3. Story prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

### N-PAY-T03 — run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corre

**Implementation instructions.** OUTCOME: run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement: Gross-to-net, payroll approval and ledger posting
STORY: Gross-to-net, payroll approval and ledger posting
SCOPE: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
PLANNED PREDECESSOR: N-PAY-T02

REVISED STORY GATES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Done when.** Evidence for run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement: Gross-to-net, payroll approval and ledger posting; applicable cases: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Apply story integration scope: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

**Cross-module handoff.** G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Claude prompt.** Claude Code — N-PAY-T03 / run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement: Gross-to-net, payroll approval and ledger posting. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. For this task, demonstrate: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
Respect updated story dependencies and handoff: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Branch feat/s3/books/n-pay; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-pay → integration/pi1-s3. Story prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

### N-PAY-T04 — Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, pay

**Implementation instructions.** OUTCOME: Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting
STORY: Gross-to-net, payroll approval and ledger posting
SCOPE: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.
TASK INSTRUCTIONS: Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run.

DEPENDENCIES: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
PLANNED PREDECESSOR: N-PAY-T03

REVISED STORY GATES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
LEARNING: Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro

V4.1 TASK UPDATE — Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Done when.** Evidence for Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting; applicable cases: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Apply story integration scope: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

**Reading and expected knowledge.** Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

**Cross-module handoff.** G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Claude prompt.** Claude Code — N-PAY-T04 / Run the positive, boundary and denied scenarios for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting. Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run. Use this scope: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. For this task, demonstrate: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.; Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro
Respect updated story dependencies and handoff: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Branch feat/s3/books/n-pay; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-pay → integration/pi1-s3. Story prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX.
Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

### N-PAY-T05 — Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-

**Implementation instructions.** OUTCOME: Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting
STORY: Gross-to-net, payroll approval and ledger posting
SCOPE: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement.
TASK INSTRUCTIONS: Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers.

DEPENDENCIES: N-PAYRULE;N-TIME;N-GL;STRY0010034;STRY0010035
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
PLANNED PREDECESSOR: N-PAY-T04

REVISED STORY GATES: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035
HANDOFF: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
LEARNING: Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions

V4.1 TASK UPDATE — Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Done when.** Evidence for Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting; applicable cases: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.
Apply story integration scope: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.

**Reading and expected knowledge.** Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.

R49 — Atomic outbox, duplicate delivery and idempotent consumers; test crashes and retries.
R50 — Orchestration, compensation and durable workflow state; never delete posted financial history.

**Cross-module handoff.** G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.

G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
V4.1 owner: Books Payroll. Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.

**Claude prompt.** Claude Code — N-PAY-T05 / Record evidence, operational handoff and reviewer sign-off for Gross-to-net, payroll approval and ledger posting: Gross-to-net, payroll approval and ledger posting. Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers. Use this scope: Use existing payroll stages, approved time/leave, compensation and rule versions; run preview, exceptions, independent approval, idempotent post, payment proposal and publish after approved state; corrections and final settlement. For this task, demonstrate: US/India golden fixtures match gross/net/liabilities; maker-checker enforced; repeat post once; Tally export or native book of record, never both; no live payout.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; V4 Blueprint Country Compliance, Function Reuse Map, Acceptance Tests; G5/G6.; Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.irs.gov/forms-instructions
Respect updated story dependencies and handoff: G6: Payroll workbench and run owner are Books/MFIN. Inspect existing payroll schemas/functions (do not move tables blindly). Consume approved People time/leave, employer/entity, compensation and versioned rules; readiness exceptions block run where required; salaried payroll may not require timesheets. Independent approval, exact-once GL posting, payment proposal only, publication separate from settlement. Publish immutable run and payslip reference.
Branch feat/s3/books/n-pay; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-pay → integration/pi1-s3. Story prerequisites: N-GL;STRY0020071-S2;N-TIME;N-PAYRULE;STRY0010030;STRY0010034;STRY0010035;N-OUTBOX.
Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll owns calculation/run/approval; People supplies time and employment snapshots; Ledger posts via API; Banking synthetic settlement adapter until G9; publish payslips under explicit policy.
Task-specific evidence for the following parent acceptance (where applicable): US/India golden fixtures pass; same approved run produces one journal; unknown payment status pauses rather than retries; no actual money movement; no cross-service SQL writes.
