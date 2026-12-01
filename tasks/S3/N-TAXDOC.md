# N-TAXDOC — Payslips, statutory documents and filing readiness

| Field | Value |
|---|---|
| Story key (= ServiceNow number = branch suffix = PR title prefix) | `N-TAXDOC` — CREATE in ServiceNow first, then record the number |
| Sprint · points | S3 · 5 (1 point = 6 hours) |
| Service · lane | payroll · Books Payroll |
| Branch → merge target | `feat/s3/payroll/n-taxdoc` → `integration/pi1-s3` |
| Integration gates | G6;G7 |
| Epic · theme | Tax & statutory compliance · Sign up to setup |
| Execution order · wave | 84 · S3.04 |

> ⚠️ 5 points is above the squad's 3-point story limit. Ask your lead which tasks to take first; do not start the whole story as one unit.

## Depends on

| Story | Title | Owner | Sprint | Handling |
|---|---|---|---|---|
| `N-DOC` | Central documents and compliance catalog | DTS-DEV-Platform | S2 | ↗ other squad: use its contract/mock |
| `STRY0010031` | Secure employee document storage | DTS-DEV-Platform | S2 | ↗ other squad: use its contract/mock |
| `N-PAY` | Gross-to-net, payroll approval and ledger posting | DTS-DEV-Payroll | S3 | same squad |

## Description and scope

As a Payroll/tax administrator, I want payslips, statutory documents and filing readiness, so the corresponding Druthion business workflow is reliable and secure.

IMPLEMENTATION: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.

DEPENDENCIES: N-DOC;STRY0010031;N-PAY
THEME: Sign up to setup | EPIC: Tax & statutory compliance | FLOW: 1/2/3 | SPRINT: 3
TASKS: N-TAXDOC-T01 — Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Payslips, statutory documents and fil...
N-TAXDOC-T02 — Publish protected payslips: Payslips, statutory documents and filing readiness
N-TAXDOC-T03 — US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current ...
N-TAXDOC-T04 — Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness
N-TAXDOC-T05 — Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Payslips, statutory documents and fil...

GUARDRAILS: Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes.

EXECUTION / HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
BRANCH: feat/s3/books/n-taxdoc → integration/pi1-s3
READ: V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.

V4.1 MICROservices — V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

## Acceptance criteria

Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Integration / scope acceptance: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

V4.1 ACCEPTANCE — Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

## Handoff / completion boundary

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

## Architecture reference

V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.

V4.1 Microservices Interface and Role Privilege Plan, section 7; service ownership, contracts and deployment.

## What to study

R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.

## Learning references

https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security

## Claude implementation prompt

Implement N-TAXDOC — Payslips, statutory documents and filing readiness only after dependencies pass. Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. Acceptance: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return implementation plan, exact existing/new objects, UI states where relevant, seed changes, test evidence and blockers.
Use updated dependency gate: N-DOC;STRY0010031;N-PAY. G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance. and https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security. Return source-based notes, exact contracts, negative cases and PR evidence.

V4.1 OVERRIDES EARLIER ARCHITECTURE/BRANCH/ENVIRONMENT INSTRUCTIONS.
Branch: feat/s3/payroll/n-taxdoc → integration/pi1-s3
Prerequisites: N-DOC;STRY0010031;N-PAY
V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Acceptance: Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

## Tasks

| Task | Type | Title | Predecessors |
|---|---|---|---|
| `N-TAXDOC-T01` | Spike | Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Payslips, statutory documents and fil... | N-DOC;N-PAY;STRY0010031 |
| `N-TAXDOC-T02` | Development | Publish protected payslips: Payslips, statutory documents and filing readiness | N-TAXDOC-T01 |
| `N-TAXDOC-T03` | Development | US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current ... | N-TAXDOC-T02 |
| `N-TAXDOC-T04` | Test | Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness | N-TAXDOC-T03 |
| `N-TAXDOC-T05` | Documentation | Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Payslips, statutory documents and fil... | N-TAXDOC-T04 |

### N-TAXDOC-T01 — Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Paysl

**Implementation instructions.** OUTCOME: Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness
STORY: Payslips, statutory documents and filing readiness
SCOPE: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.
TASK INSTRUCTIONS: Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code.

DEPENDENCIES: N-PAY;N-DOC
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
PLANNED PREDECESSOR: N-PAY;N-DOC

REVISED STORY GATES: N-DOC;STRY0010031;N-PAY
HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
LEARNING: Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
REFERENCE URLS:
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security

V4.1 TASK UPDATE — Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Done when.** Evidence for Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness; applicable cases: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Apply story integration scope: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

**Reading and expected knowledge.** Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.

**Cross-module handoff.** G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Claude prompt.** Claude Code — N-TAXDOC-T01 / Inventory exact existing implementation and approve design for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness. Read-only discovery: identify exact existing tables, columns, functions, route files, dependencies and gaps. Output comparison and options; stop for approval before code. Use this scope: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. For this task, demonstrate: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.; Extract workflow states, required fields, country rules, and existing objects; cite section and compare to current implementation.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
Respect updated story dependencies and handoff: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Branch feat/s3/books/n-taxdoc; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-taxdoc → integration/pi1-s3. Story prerequisites: N-DOC;STRY0010031;N-PAY.
Investigate and document the actual service ownership, dependencies, APIs, gaps, and migration impact relevant to this task. Do not claim implementation.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

### N-TAXDOC-T02 — Publish protected payslips: Payslips, statutory documents and filing readiness

**Implementation instructions.** OUTCOME: Publish protected payslips: Payslips, statutory documents and filing readiness
STORY: Payslips, statutory documents and filing readiness
SCOPE: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: N-PAY;N-DOC
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
PLANNED PREDECESSOR: N-TAXDOC-T01

REVISED STORY GATES: N-DOC;STRY0010031;N-PAY
HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
REFERENCE URLS:
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Done when.** Evidence for Publish protected payslips: Payslips, statutory documents and filing readiness; applicable cases: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Apply story integration scope: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.

**Cross-module handoff.** G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Claude prompt.** Claude Code — N-TAXDOC-T02 / Publish protected payslips: Payslips, statutory documents and filing readiness. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. For this task, demonstrate: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
Respect updated story dependencies and handoff: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Branch feat/s3/books/n-taxdoc; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-taxdoc → integration/pi1-s3. Story prerequisites: N-DOC;STRY0010031;N-PAY.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

### N-TAXDOC-T03 — US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with his

**Implementation instructions.** OUTCOME: US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt: Payslips, statutory documents and filing readiness
STORY: Payslips, statutory documents and filing readiness
SCOPE: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.
TASK INSTRUCTIONS: Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior.

DEPENDENCIES: N-PAY;N-DOC
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
PLANNED PREDECESSOR: N-TAXDOC-T02

REVISED STORY GATES: N-DOC;STRY0010031;N-PAY
HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
LEARNING: Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
REFERENCE URLS:
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security

V4.1 TASK UPDATE — Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Done when.** Evidence for US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt: Payslips, statutory documents and filing readiness; applicable cases: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Apply story integration scope: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

**Reading and expected knowledge.** Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.

**Cross-module handoff.** G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Claude prompt.** Claude Code — N-TAXDOC-T03 / US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt: Payslips, statutory documents and filing readiness. Implement only this task slice; use reviewed migrations and deterministic backend authorization; wire only supported operations; preserve compatible existing behavior. Use this scope: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. For this task, demonstrate: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.; Implement this task only; map reference behavior to existing schema/function, UI state and authorization; use synthetic fixtures.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
Respect updated story dependencies and handoff: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Branch feat/s3/books/n-taxdoc; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-taxdoc → integration/pi1-s3. Story prerequisites: N-DOC;STRY0010031;N-PAY.
Implement the task-specific portion of the V4.1 scope on the owning service; use contract fixtures where the downstream service is not ready. Do not implement unrelated tasks.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

### N-TAXDOC-T04 — Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statut

**Implementation instructions.** OUTCOME: Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness
STORY: Payslips, statutory documents and filing readiness
SCOPE: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.
TASK INSTRUCTIONS: Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run.

DEPENDENCIES: N-PAY;N-DOC
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
PLANNED PREDECESSOR: N-TAXDOC-T03

REVISED STORY GATES: N-DOC;STRY0010031;N-PAY
HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
LEARNING: Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.
REFERENCE URLS:
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro

V4.1 TASK UPDATE — Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Done when.** Evidence for Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness; applicable cases: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Apply story integration scope: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

**Reading and expected knowledge.** Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.

**Cross-module handoff.** G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Claude prompt.** Claude Code — N-TAXDOC-T04 / Run the positive, boundary and denied scenarios for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness. Execute positive, boundary and negative cases for this task; attach commands, fixture IDs, expected/actual and screenshots or logs; fail if any required check is not run. Use this scope: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. For this task, demonstrate: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.; Turn reference behavior into expected values and positive/negative test cases; attach actual results and trace.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
R03 — Allow/deny fixtures as real database roles; direct REST/RPC checks.
R32 — Browser E2E, fixtures, trace artifacts and user journeys.
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
https://playwright.dev/docs/intro
Respect updated story dependencies and handoff: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Branch feat/s3/books/n-taxdoc; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-taxdoc → integration/pi1-s3. Story prerequisites: N-DOC;STRY0010031;N-PAY.
Execute task-specific positive/negative contract, tenant/entity, failure/replay and regression cases as applicable; record actual outputs, not assumed passes.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

### N-TAXDOC-T05 — Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Paysl

**Implementation instructions.** OUTCOME: Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness
STORY: Payslips, statutory documents and filing readiness
SCOPE: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt.
TASK INSTRUCTIONS: Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers.

DEPENDENCIES: N-PAY;N-DOC
DONE WHEN: Task-specific artifact or code is reviewed; applicable story checks pass: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
PLANNED PREDECESSOR: N-TAXDOC-T04

REVISED STORY GATES: N-DOC;STRY0010031;N-PAY
HANDOFF: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
LEARNING: Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
REFERENCE URLS:
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security

V4.1 TASK UPDATE — Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Done when.** Evidence for Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness; applicable cases: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.
Apply story integration scope: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Attach reference section/effective date (where statutory), expected vs actual, PR or design evidence.

Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.

**Reading and expected knowledge.** Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.

**Cross-module handoff.** G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.

G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
V4.1 owner: Books Payroll. Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.

**Claude prompt.** Claude Code — N-TAXDOC-T05 / Record evidence, operational handoff and reviewer sign-off for Payslips, statutory documents and filing readiness: Payslips, statutory documents and filing readiness. Produce/update the intent, spec, ADR, prompt dictionary or runbook relevant to this task; include exact references, decision owner and unresolved blockers. Use this scope: Publish protected payslips; US W-2/appropriate contractor forms and payroll filings as applicable; India salary TDS certificates/statements with historical Form 16/24Q and current form versions subject to CA review; track due date, filing status and receipt. For this task, demonstrate: Self-only download; historical form/version correct; synthetic totals reconcile to payroll/GL; filing sandbox evidence or documented blocker; no automatic statutory submission.. Work only in verified DEV/scratch. Inspect actual schema, SQL bodies, grants, RLS, API and React components before changing; classify REUSE/EXTEND/NEW. Use synthetic US/India data, preserve codes and current working functionality. Do not run production changes, live payment, destructive SQL or unapproved statutory filings. Attach PR, test evidence and rollback/recovery notes. Return changed files, exact reuse decisions, checks run, expected/actual results and blockers. Do not mark complete if evidence is missing.
Read V4 Functional Specification: US and India finance & tax; Critical 2026 transition; V4 Blueprint Country Compliance.; Record decision, source section, effective date, inputs/outputs and implementation handoff; no unsupported statutory claim.
R16 — Salary TDS return format, applicable tax year and filing receipt; historical 24Q vs applicable new form.
R29 — Retrieve notified Income-tax Act/Rules and applicable Form 130 certificate; CA validates year, thresholds and forms.
R44 — Retrieve current W-2, W-3, applicable 1099, 941/940 versions; validate employer and tax year.
R28 — Filing form selection, deposits and reconciliation; W-2/1099 treatment separately verify.
R27 — Separate protected field access from row access; verify projections and exports.
https://www.incometax.gov.in/iec/foportal/newformpage/forms/form138-um
https://www.incometax.gov.in/iec/foportal/
https://www.irs.gov/forms-instructions
https://www.irs.gov/faqs/small-business-self-employed-other-business/forms-940-941-944-and-1040-sch-h-employment-taxes
https://supabase.com/docs/guides/database/postgres/column-level-security
Respect updated story dependencies and handoff: G6: Books payroll publishes versioned payslip/tax-doc artifact; People self-service reads only own published docs using scoped access. Retain historical forms and applicable current forms; no automatic filing.
Branch feat/s3/books/n-taxdoc; merge via PR into integration/pi1-s3.

V4.1 OVERRIDES earlier architecture/branch/environment instructions. Branch feat/s3/payroll/n-taxdoc → integration/pi1-s3. Story prerequisites: N-DOC;STRY0010031;N-PAY.
Record service/contract version, ownership, PR, acceptance evidence, open gaps and reviewer sign-off for the task.
Parent service scope: V4.1: independently deployable services in a monorepo; owner-only writes, versioned API/events, scoped workload identity + delegated actor, tenant/entity policy at each service. Existing Supabase schemas stay initially; no cross-owner direct writes. DEV+TEST (disposable), UAT/QA, PROD. Preserve existing role identifiers and draft grants.
Owner: Books Payroll. Data boundary: existing wfo payroll-specific tables and mfin payroll/tax mappings; validate ownership. Candidate API: /v1/payroll-runs; /v1/payroll-publications.
Specific work: Payroll publishes PayslipPublished.v1 only under approved run/publication policy; Documents stores protected artifacts; People facade requests authorized download.
Task-specific evidence for the following parent acceptance (where applicable): Self-only published payslip; no unapproved or cross-entity file access; duplicate publication harmless; immutable statutory version recorded.
