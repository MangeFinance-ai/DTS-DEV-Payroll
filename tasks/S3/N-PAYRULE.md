# N-PAYRULE — US and India payroll rule packs

| Field | Value |
|---|---|
| Story key (= ServiceNow number = branch suffix = PR title prefix) | `N-PAYRULE` — CREATE in ServiceNow first, then record the number |
| Sprint · points | S3 · 5 (1 point = 6 hours) |
| Service · lane | payroll · Books Payroll |
| Branch → merge target | `feat/s3/payroll/n-payrule` → `integration/pi1-s3` |
| Integration gates | G6 |
| Epic · theme | Payroll setup & country rule packs · Time to pay |
| Execution order · wave | 77 · S3.01 |

> ⚠️ 5 points is above the squad's 3-point story limit. Ask your lead which tasks to take first; do not start the whole story as one unit.

## Depends on

| Story | Title | Owner | Sprint | Handling |
|---|---|---|---|---|
| `STRY0010018` | US tax profile field discovery | DTS-DEV-Payroll | S1 | same squad |
| `STRY0010023` | US payroll gap and statutory rule discovery | DTS-DEV-Payroll | S1 | same squad |
| `STRY0010033` | Payroll code structure and dependency plan | DTS-DEV-Payroll | S1 | same squad |
| `STRY0010038` | US employee profile and restricted fields | DTS-DEV-People | S2 | ↗ other squad: use its contract/mock |
| `STRY0010039` | India employee profile and restricted fields | DTS-DEV-People | S2 | ↗ other squad: use its contract/mock |
| `N-SEED` | COA, accounting books, calendars and seed packs | DTS-DEV-Platform | S2 | ↗ other squad: use its contract/mock |
| `N-TAX` | Effective-dated US sales/use and India GST/TDS setup | DTS-DEV-Books | S2 | ↗ other squad: use its contract/mock |
| `STRY0020071-S2` | Payroll home, run stages and first-run configuration — Sprint 2 integration & evidence | DTS-DEV-Payroll | S2 | same squad |

## Description and scope

As a Payroll specialist, I want us and india payroll rule packs, so the corresponding Druthion business workflow is reliable and secure.

IMPLEMENTATION: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.

DEPENDENCIES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
THEME: Time to pay | EPIC: Payroll setup & country rule packs | FLOW: 1/2 | SPRINT: 3
TASKS: N-PAYRULE-T01 — Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rule packs
N-PAYRULE-T02 — Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date: US and India payroll rule p...
N-PAYRULE-T03 — approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs
N-PAYRULE-T04 — Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs
N-PAYRULE-T05 — Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rule packs

GUARDRAILS: Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes.

EXECUTION / HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
BRANCH: feat/s3/books/n-payrule → integration/pi1-s3
READ: V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.

V4.1 MICROservices — V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

## Acceptance criteria

Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Integration / scope acceptance: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

V4.1 ACCEPTANCE — Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

## Handoff / completion boundary

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

## Architecture reference

V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.

V4.1 Microservices Interface and Role Privilege Plan, section 7; service ownership, contracts and deployment.

## What to study

R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.

## Learning references

https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/

## Claude implementation prompt

Implement N-PAYRULE — US and India payroll rule packs only after dependencies pass. Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. Acceptance: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return implementation plan, exact existing/new objects, UI states where relevant, seed changes, test evidence and blockers.
Use updated dependency gate: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2. Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions. and https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/. Return source-based notes, exact contracts, negative cases and PR evidence.

V4.1 OVERRIDES EARLIER ARCHITECTURE/BRANCH/ENVIRONMENT INSTRUCTIONS.
Branch: feat/s3/payroll/n-payrule → integration/pi1-s3
Prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Acceptance: Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

## Tasks

| Task | Type | Title | Predecessors |
|---|---|---|---|
| `N-PAYRULE-T01` | Spike | Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rule packs | N-SEED;N-TAX;STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;STRY0020071-S2 |
| `N-PAYRULE-T02` | Development | Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date: US and India payroll rule p... | N-PAYRULE-T01 |
| `N-PAYRULE-T03` | Development | approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs | N-PAYRULE-T02 |
| `N-PAYRULE-T04` | Test | Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs | N-PAYRULE-T03 |
| `N-PAYRULE-T05` | Documentation | Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rule packs | N-PAYRULE-T04 |

### N-PAYRULE-T01 — Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rul

**Implementation instructions.** OUTCOME: Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rule packs
STORY: US and India payroll rule packs
SCOPE: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.
TASK INSTRUCTIONS: Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code.

DEPENDENCIES: STRY0010023;STRY0010018;N-SEED;N-TAX
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
PLANNED PREDECESSOR: STRY0010023;STRY0010018;N-SEED;N-TAX

REVISED STORY GATES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
LEARNING: Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/

V4.1 TASK UPDATE — Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Done when.** Evidence for Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rule packs; applicable cases: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Apply story integration scope: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

**Reading and expected knowledge.** Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.

**Cross-module handoff.** Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Claude prompt.** Claude Code — N-PAYRULE-T01 / Inventory exact existing implementation and approve design for US and India payroll rule packs: US and India payroll rule packs. Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code. Use this scope: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. For this task, demonstrate: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.; Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/
Respect updated story dependencies and handoff: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Branch feat/s3/books/n-payrule; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-payrule → integration/pi1-s3. Story prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2.
Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

### N-PAYRULE-T02 — Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-d

**Implementation instructions.** OUTCOME: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date: US and India payroll rule packs
STORY: US and India payroll rule packs
SCOPE: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: STRY0010023;STRY0010018;N-SEED;N-TAX
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
PLANNED PREDECESSOR: N-PAYRULE-T01

REVISED STORY GATES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Done when.** Evidence for Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date: US and India payroll rule packs; applicable cases: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Apply story integration scope: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.

**Cross-module handoff.** Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Claude prompt.** Claude Code — N-PAYRULE-T02 / Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date: US and India payroll rule packs. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. For this task, demonstrate: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/
Respect updated story dependencies and handoff: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Branch feat/s3/books/n-payrule; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-payrule → integration/pi1-s3. Story prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

### N-PAYRULE-T03 — approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs

**Implementation instructions.** OUTCOME: approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs
STORY: US and India payroll rule packs
SCOPE: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: STRY0010023;STRY0010018;N-SEED;N-TAX
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
PLANNED PREDECESSOR: N-PAYRULE-T02

REVISED STORY GATES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Done when.** Evidence for approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs; applicable cases: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Apply story integration scope: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.

**Cross-module handoff.** Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Claude prompt.** Claude Code — N-PAYRULE-T03 / approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates: US and India payroll rule packs. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. For this task, demonstrate: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/
Respect updated story dependencies and handoff: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Branch feat/s3/books/n-payrule; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-payrule → integration/pi1-s3. Story prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

### N-PAYRULE-T04 — Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs

**Implementation instructions.** OUTCOME: Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs
STORY: US and India payroll rule packs
SCOPE: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.
TASK INSTRUCTIONS: Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run.

DEPENDENCIES: STRY0010023;STRY0010018;N-SEED;N-TAX
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
PLANNED PREDECESSOR: N-PAYRULE-T03

REVISED STORY GATES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
LEARNING: Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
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
https://www.incometax.gov.in/iec/foportal/
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro

V4.1 TASK UPDATE — Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Done when.** Evidence for Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs; applicable cases: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Apply story integration scope: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

**Reading and expected knowledge.** Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.

**Cross-module handoff.** Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Claude prompt.** Claude Code — N-PAYRULE-T04 / Run the positive, boundary and denied scenarios for US and India payroll rule packs: US and India payroll rule packs. Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run. Use this scope: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. For this task, demonstrate: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.; Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro
Respect updated story dependencies and handoff: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Branch feat/s3/books/n-payrule; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-payrule → integration/pi1-s3. Story prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2.
Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

### N-PAYRULE-T05 — Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rul

**Implementation instructions.** OUTCOME: Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rule packs
STORY: US and India payroll rule packs
SCOPE: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates.
TASK INSTRUCTIONS: Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers.

DEPENDENCIES: STRY0010023;STRY0010018;N-SEED;N-TAX
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
PLANNED PREDECESSOR: N-PAYRULE-T04

REVISED STORY GATES: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2
HANDOFF: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
LEARNING: Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
REFERENCE URLS:
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/

V4.1 TASK UPDATE — Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Done when.** Evidence for Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rule packs; applicable cases: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.
Apply story integration scope: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.

**Reading and expected knowledge.** Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.

**Cross-module handoff.** Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.

Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
V4.1 owner: Books Payroll. Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.

**Claude prompt.** Claude Code — N-PAYRULE-T05 / Record evidence, operational handoff and reviewer sign-off for US and India payroll rule packs: US and India payroll rule packs. Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers. Use this scope: Effective-dated components, wage basis, withholding, benefits, employer contributions, overtime, proration and year-to-date; approved CPA/CA fixtures, pay groups and ledger mappings. No hardcoded current rates. For this task, demonstrate: Missing rule blocks calculation; historical rerun uses version; country/employer isolation; approved golden scenarios and precision tests pass.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: Payroll and statutory reporting; Country packs; V4 Blueprint Country Compliance and SRC Country-aware functions.; Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R12 — Employer withholding, wage bases, deposits and employer taxes; select applicable year.
R13 — W-4, automated withholding method, pay frequency and rounding; pin approved tax year.
R14 — Overtime coverage and exemptions, state interactions; classify worker before calculation.
R15 — A-4, work jurisdiction and withholding; Arizona example only, discover actual states.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R17 — Employer registration, UAN/ECR, contribution applicability; obtain approved rates for period.
R30 — Retrieve official applicable coverage, wage ceiling and contributions; CA validate, no rate assumptions.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
https://www.irs.gov/publications/p15
https://www.irs.gov/publications/p15t
https://www.dol.gov/agencies/whd/overtime/
https://azdor.gov/business/withholding-tax
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://unifiedportal-emp.epfindia.gov.in/epfo/
https://www.esic.gov.in/
https://www.incometax.gov.in/iec/foportal/
Respect updated story dependencies and handoff: Books owns payroll rule calculation; HR supplies effective-dated compensation/employer/work jurisdiction. US federal + configured state/local and India tax-year-specific rule versions; CPA/CA approval before activation.
Branch feat/s3/books/n-payrule; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-payrule → integration/pi1-s3. Story prerequisites: STRY0010018;STRY0010023;STRY0010033;STRY0010038;STRY0010039;N-SEED;N-TAX;STRY0020071-S2.
Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Implement this existing story within its owning service. Reuse validated tables/functions, document external dependencies and use owner APIs instead of direct writes.
Task-specific evidence for the following parent acceptance (where applicable): Applicable service contract, negative authorization and independent build/health checks pass; existing business acceptance remains required.
