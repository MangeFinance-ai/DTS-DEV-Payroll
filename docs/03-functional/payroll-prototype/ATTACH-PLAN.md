# Payroll prototype: audit, screens and where each one attaches

Status: **prototype only.** Everything lives in `dev/payroll/` and `docs/payroll-prototype/` on branch `payroll-prototype`.
No file under `src/`, `supabase/` or `package.json` is changed, no route is registered, nothing is applied to a database.

Run it: `npx vite --config dev/vite.hub.config.ts --port 5184`, then open
`http://localhost:5184/dev/payroll/index.html?skin=wfo&mode=light#/home`

| Query | Values |
|---|---|
| `skin` | `wfo` (real theme engine, any system preset) or `mfin` (`.mfin-root` tokens) |
| `mode` | `light`, `dark` |
| `preset`, `style` | any `SYSTEM_PRESETS` code, any of the six styles (WFO skin) |
| `mfin` | `midnight`, `obsidian`, `light` (MFIN skin) |
| `entity` | `IN` (INR, monthly) or `US` (USD, semi-monthly) |
| `state` | `loading`, `empty`, `error` |
| hash | `#/home #/run #/runs #/statutory #/reports #/setup #/profile #/mypay` |

Checks: `node dev/payroll/verify.mjs 5184` (contrast sweep over every screen, both pay groups, six looks, plus a wizard walk-through)
and `node dev/payroll/shoot.mjs 5184` (screenshots into `screenshots/`).

## What already exists (read-only audit, 2026-10-29)

| Area | Reality |
|---|---|
| Live tables (`wfo`) | `wfo_payroll_run` (0), `wfo_payslip` (0), `wfo_payslip_earning`, `wfo_payslip_deduction`, `wfo_payroll_component_config` (10), `wfo_employee_compensation` (0), `wfo_employee_address` (5), `wfo_job_pay_band` |
| Live functions | `wfo.fn_my_payslips`, `wfo.fn_my_payslip_detail`, `wfo.check_payslip_lock` |
| Not live | `fn_wfo_generate_payroll_run`, `fn_wfo_approve_payslip`, `fn_wfo_publish_payslip` (migration `20261020120000`, marked proposed); interface rows `MFIN_MONTHLY_PAYROLL` and `MFIN_STATUTORY_LIABILITIES` (migration `20261020110000`) |
| Live interface | `WFO_MY_PAYSLIPS`, `/wfo/payslips`, `wfo.payslips.my` |
| Empty or missing | `mfin.tax_regime / tax_jurisdiction / tax_rate` (0 rows); no employee tax profile, employee bank account, pay calendar, run validations, ledger posting, pay batch or payslip PDF |
| Frontend | WFO `MyPayslipsPage` (list, detail, all states); MFIN `MonthlyPayrollScreen` + `PayslipDetailDrawer` (bulk actions disabled); statutory screen has a row proposal but no component |

This corrects the pasted spike, which assumed no payroll objects. Live data is empty, so there is nothing to migrate.

## Screens and where they attach

| Prototype view | Attach to | Interface code and key (proposed) | Privileges | Extends | Waits for |
|---|---|---|---|---|---|
| `#/home` Payroll home | MFIN `MFIN_PAYROLL` module, landing row | `MFIN_PAYROLL_HOME`, `/mfin/payroll`, `mfin.payroll.home` | READ | new | pay calendar, run summary view, alert feed |
| `#/run` Run payroll wizard | MFIN direct route (same pattern as Invoice Builder) | `MFIN_MONTHLY_PAYROLL`, `/mfin/payroll/monthly/new`, wrapped in `MfinRequireInterface` | CREATE, APPROVE, PUBLISH | `MonthlyPayrollScreen`, vendor `Stepper`, `newRequestId` | Stage 2 functions applied, run validations, ledger posting |
| `#/runs` Pay runs | MFIN existing | `MFIN_MONTHLY_PAYROLL`, `/mfin/payroll/monthly`, `mfin.payroll.monthly` (registered) | READ | `MonthlyPayrollScreen`, `PayslipDetailDrawer` | bulk validate / approve / publish |
| `#/statutory` Taxes and statutory | MFIN | `MFIN_STATUTORY_LIABILITIES`, `/mfin/payroll/statutory`, `mfin.payroll.statutory` (component to build and register) | READ, UPDATE | new | liability, deposit and filing tables; tax rate data |
| `#/reports` Reports | MFIN reporting | report definitions via `fn_mfin_run_report` | READ, DOWNLOAD | existing report runner | payroll report definitions |
| `#/setup` Setup | MFIN `MFIN_PAYROLL` setup tab | `MFIN_PAYROLL_SETUP` | READ, UPDATE | component config service (live) | pay calendar and pay group tables |
| `#/profile` Employee pay profile | WFO HR employee record, new tab | WFO HR interface, data owned by WFO | READ, UPDATE (HR) | WFO employee pages, `WfoDrawer` | bank account and tax profile tables; compensation rows |
| `#/mypay` My payslips | WFO, live | `WFO_MY_PAYSLIPS`, `/wfo/payslips`, `wfo.payslips.my` | READ, DOWNLOAD | `MyPayslipsPage` | PDF generation; YTD fields |

Not prototyped (later): employee "My pay" self service (compensation, masked bank, tax declarations), off-cycle run as its own modal, payslip PDF layout.

### Mechanics to remember when attaching
- MFIN: add the component to `CANONICAL_REGISTRY` (`mfin-component-registry.ts`), add `payroll` to `MFIN_ROUTE_SHAPE` in `MfinRoutes.tsx`, add the migration row, update the registration tests; `PUBLISH` is missing from the frontend `PrivilegeAction` union.
- WFO: register the key in `WFO_COMPONENT_REGISTRY`, add icons to `NAV_ICONS` (no payroll entries today), add payroll statuses to `StatusChip`, give `wfo-payroll-detail` a CSS rule.
- Role grants are a manual owner step (`WFO-RULES.md`); migrations do not touch them.
- Screens stay inside `.mfin-root` and use `--dt-*` tokens only; never edit `src/features/mfin/vendor/`.

## Design notes
- Information architecture follows ADP RUN: an Upcoming payroll card (period, due date, pay date, readiness, Run payroll), a pay calendar, "things to do" with days remaining, a last-payroll donut, a four-step run wizard (Inputs, Review, Preview, Approve), and a confirmation screen with next actions. No ADP branding, copy or imagery.
- The ADP screenshots in the request were not visible to the assistant; the layout follows the written ADP RUN feature list in the spike. Re-send them to tighten spacing and hierarchy.
- All figures are fictional and statutory amounts are illustrative; this is not a tax calculation.
- Approval is maker-checker: the approver list excludes the person who calculated the run, and approval stays disabled while an unpayable employee is included.
- Every screen has loading, empty, error and "backend not connected" treatments.

## Finding for the theme work
In dark mode every theme-engine preset uses `danger_color #B42318`, which reads about 3:1 as text on dark tints. The prototype lightens it locally; the preset values should get a readable danger-text token.

## Open decisions (yours)
1. `payroll` schema (spike) versus the live `wfo.wfo_payroll_*` tables.
2. Admin payroll under MFIN (recommended) versus an HR page in WFO.
3. Build versus buy the US tax engine; manual payment first for the pilot.
