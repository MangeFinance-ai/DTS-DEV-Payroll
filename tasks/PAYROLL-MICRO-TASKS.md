# Payroll — micro-tasks (PROPOSED, needs owner approval)

The big payroll stories are 5–8 points and look heavy. Below, each is split into small backend pieces of **1–3 points** that one developer can finish in a day or two. They are **sub-tasks under the existing tasks** (`-T02`, `-T03`), so no new story or ServiceNow story number is created. Each micro-task names the table(s) and the checks that prove it. Points are *proposed sizing*; CLAUDE.md §10 says new implementation effort is re-estimated and approved by the owner. The backlog's own 5/8/5 for these stories look low for this scope.

Create / edit / view / retire (**never hard-delete** posted or approved records; only drafts may be removed) is the pattern for every table below. Every table has `organization_id`, `legal_entity_id`, `country_code` (US or IN), RLS, and a cross-tenant denial test.

## N-PAYRULE — US and India payroll rule packs (parent 5 pts)

| ID | Pts | Micro-task | Deliverable (backend) | Proven by |
|---|---|---|---|---|
| PR-M01 | 2 | Rule pack + version tables | `payroll_rule_pack`, `payroll_rule_version` (country, effective_from/to, status draft/approved, approved_by, approved_at); create/edit draft, approve, retire | Cannot activate without a different approver; historical version unchanged after a new one is approved |
| PR-M02 | 2 | Components and wage basis | `payroll_component` (earning / deduction / employer contribution, wage-basis flags), create/edit/view/retire | Retired component stays visible on old runs |
| PR-M03 | 3 | US calculation function | Pure function: version + inputs → federal withholding, FICA, overtime, proration | US golden vectors (`STRY0010034`) pass to the cent |
| PR-M04 | 3 | India calculation function | Pure function: version + inputs → PF, ESI, professional tax, TDS (tax-year versions) | India golden vectors (`STRY0010035`) pass |
| PR-M05 | 2 | Year-to-date + proration + rerun | YTD accumulators; run pins `rule_version_id`; rerun uses the pinned version | A rerun after a rate change reproduces the original numbers |
| PR-M06 | 2 | Pay groups + ledger mappings | `payroll_pay_group`, `payroll_account_map` (reuse the existing mapping design) | **Missing rule blocks calculation** (error code, no partial result) |

## N-PAY — Gross-to-net, approval and ledger posting (parent 8 pts)

| ID | Pts | Micro-task | Deliverable (backend) | Proven by |
|---|---|---|---|---|
| PAY-M01 | 2 | Pay run + stages | `payroll_run` with the six-stage state machine; create/list/view; one non-cancelled run per entity per period | Illegal stage jump rejected |
| PAY-M02 | 3 | Preview + exceptions | Gross-to-net per employee from approved time/leave, compensation and the pinned rule version; exception list (missing rule, missing compensation) | Exceptions block the run; salaried staff do not require timesheets |
| PAY-M03 | 2 | Maker-checker approval | Approve/return with reason; approver ≠ preparer; approved run immutable | Self-approval denied; second approval attempt denied |
| PAY-M04 | 3 | Idempotent ledger posting | Post a balanced journal through the Ledger contract (`N-GL`) with an idempotency key | Posting twice creates one journal; Tally export and native posting are mutually exclusive |
| PAY-M05 | 2 | Payment proposal + publish | Payment *proposal* only (no live payout); publish payslip reference after approval, separate from settlement | No payout call exists in the code path |
| PAY-M06 | 3 | Corrections + final settlement | Reversal/adjustment runs, final settlement; posted history preserved | Correction reverses, never deletes |

## N-TAXDOC — Payslips, statutory documents, filing readiness (parent 5 pts)

| ID | Pts | Micro-task | Deliverable (backend) | Proven by |
|---|---|---|---|---|
| DOC-M01 | 2 | Protected payslip publish | Versioned payslip artifact in protected storage; self-only read | Another employee, another entity and an unpublished payslip all denied; duplicate publish harmless |
| DOC-M02 | 3 | US forms | W-2 / contractor-form data assembly, form-version table (historical + current) | Totals reconcile to payroll and ledger on synthetic data |
| DOC-M03 | 3 | India forms | TDS certificate / Form 16 and 24Q data, versioned, flagged for CA review | Historical form version reproduces its original layout |
| DOC-M04 | 2 | Filing tracker | `payroll_filing` (due date, status, receipt reference) | No automatic submission path exists |

## Order

`PR-M01 → PR-M02 → PR-M03 ∥ PR-M04 → PR-M05 → PR-M06 → PAY-M01 → PAY-M02 → PAY-M03 → PAY-M04 → PAY-M05 → PAY-M06 → DOC-M01 … DOC-M04`
`PR-M03` and `PR-M04` can run in parallel (US and India). `PAY-M04` waits for the Ledger contract from the Finance squad (`N-GL`): build it against the mock first.

Upstream: `N-TIME` (People, approved time), `N-GL` (Finance, posting), `N-SEED` and `N-TAX` (setup and tax tables), `N-DOC` (Platform, document storage).
