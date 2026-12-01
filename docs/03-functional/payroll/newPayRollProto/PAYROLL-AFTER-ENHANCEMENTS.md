# Payroll after the enhancements: functions, features and screens

26 November 2026. The target state of payroll once enhancements E1–E10 from [PAYROLL-ENHANCEMENTS.md](PAYROLL-ENHANCEMENTS.md) are done. It says what changes in the database functions, what is new, and which buttons, tabs and screens change. It is a specification: **nothing here is built, applied or committed**, and every name marked *proposed* is a suggestion the builder may change.

Screen and function names that are **not** marked proposed were read from the code and from `docs/extractionsFromPayroll.md`.

## 0. Rules this design keeps

These come from `CLAUDE.md`, the payroll brief and the owner's decisions. A change that breaks one is wrong even if it looks complete.

1. **Nothing is pre-filled.** Like the state wage-tax rules screen, rate and ceiling screens ship empty or with clearly labelled "Platform draft" rows. No rate lives in application code or in a function body.
2. **With no rule rows, payroll behaves exactly as today.** The engine reads rules; no rules, no PF, no ESI. That makes every step safe to deploy before the accountant signs off, and keeps the October acceptance numbers (gross 18,000, TDS 3,240, net 14,760) unchanged until the rules are verified and the owner switches them on.
3. **Every new screen, tab or button comes from a database row.** An `application_interface` row, a `component_key` in the frozen registry, a `hasPrivilege(...)` check in the screen and the same check inside the database function. No hardcoded menu entry. Where possible, a new section goes inside an existing interface instead of adding a menu row.
4. **The payslip edit drawer keeps no Approve and no Publish button.** That was the owner's instruction on 13 Nov. Approval stays on the Pay runs list.
5. **Published payslips never change.** New fields appear on new runs only; a published snapshot is frozen.
6. **SQL is forward-only.** New functions replace old ones through new migration files. Each has a rollback and a VERIFY file, is written as `PROPOSED`, and is applied by the owner. Applied migrations are not edited.
7. **Secrets stay masked.** UAN and ESI numbers follow the bank-account and PAN pattern: stored protected, only the last four characters returned to a screen, never in a log line or an error message.
8. **No new npm dependency.**
9. **An error is never drawn as an empty result.** A failed read shows a retry state.

## 1. What changes, at a glance

| Area | Today | After |
|---|---|---|
| Provident fund | Not applied | Applied from rule rows: employee 12%, employer split EPF / EPS / EDLI / admin, wage ceiling, per-employee election |
| ESI | Not applied | Applied if a rule row exists and gross is at or below the threshold |
| Gratuity | Not shown | Provision at 4.81% of basic, employer cost only, never on net pay |
| TDS | Flat 18% of gross | Slab projection from verified rules (C14); the 18% row retires only after the accountant signs off |
| Basic vs total pay | Not checked | Warning at 50%, optionally blocking |
| Offer / pay setup | Component rows entered by hand | "Build from CTC" dialog produces the component rows |
| Employee statutory data | PAN and regime only | Adds UAN, PF election, VPF, ESI number, gratuity basis |
| Run result | Gross, deductions, net | Also employer cost, and a warnings list |
| Approval | Maker-checker only | Also refused while any rule the run used is unverified |
| Statutory screen | Empty rules, "Later" for US | PF, ESI, TDS authorities with due days; US FICA and Form 941 rows |
| Reports | "Provident fund return data" is Later | Available as CSV, plus ESI contribution data |
| Payslip | Fixed layout | Same layout; optional UAN and employer-contribution blocks controlled by template options |

## 2. Database changes

### 2.1 New and changed tables (proposed)

| Object | Change | Why |
|---|---|---|
| `wfo.wfo_employee_statutory_profile` (new, India) | Effective-dated row per employee: `uan` (protected, last four exposed), `pf_election` (`ON_CEILING` or `ON_ACTUAL_WAGES`), `vpf_percent`, `esi_number` (protected), `gratuity_basis` (`STANDARD` or `FIXED_TERM`), `effective_from`, `effective_to`. Same RLS pattern as the tax profile: two restrictive policies, functions as the only write path, secret columns not granted. | E1, E3, E4, E6. Kept separate from `wfo_employee_tax_profile` so its secrecy rules are not diluted. |
| `wfo.wfo_payslip_deduction.deduction_type` check | Extend the closed list (`pf_employee`, `pf_employer`, `pt`, `tds`, `advance`, `loan`, `other`) with `eps_employer`, `edli_employer`, `epf_admin_employer`, `vpf_employee`, `esi_employee`, `esi_employer`, `gratuity_provision`. Done by a new migration; existing rows are untouched. | The three-way employer split and ESI need their own types for the ECR, the ledger and the payslip. |
| `wfo.wfo_payroll_component_config` | Add `wage_basis` (`basic`, `pf_wages`, `gross`) and `rule_code` (links a component to an effective rule such as the EPF ceiling). A component with a `rule_code` takes its rate, ceiling and effective dates from the rule rows. Existing rows keep `wage_basis = null` and behave as today. | The table has no ceiling or cap column today (LIVE-AUDIT). The rate and ceiling stay data. |
| Rule rows (the C7 rules tables, or `mfin.tax_rate` if the builder keeps it) | New rule codes: `EPF_EMPLOYEE`, `EPF_EMPLOYER`, `EPS_EMPLOYER`, `EDLI`, `EPF_ADMIN`, `EPF_WAGE_CEILING`, `EPS_WAGE_CEILING`, `ESI_EMPLOYEE`, `ESI_EMPLOYER`, `ESI_GROSS_THRESHOLD`, `GRATUITY_PROVISION`; US: `SS_EMPLOYEE`, `SS_EMPLOYER`, `SS_WAGE_BASE`, `MEDICARE_*`, `ADDL_MEDICARE`, `OVERTIME_MULTIPLIER`, `OVERTIME_WEEKLY_HOURS`. Each row has source, tax year, effective from and to, status `unverified` or `verified`. A no-overlap constraint on the effective range. | E1, E3, E4, E9. Seeded by file 50 as `unverified`, verified by file 50b. **The values come from the accountant's answers, not from this document.** |
| `wfo.wfo_payroll_run` / `wfo_payslip` | `employer_cost` and `total_cost` columns (already proposed by the posting files). Add `warnings jsonb` on the run for the notice list. | Employer cost on screen; warnings after Generate. |
| Authorities (data, not schema) | Rows for EPFO (due day 15), ESIC (due day 15), TDS (due day 7). Entered through the existing Add authority button, not seeded. | E7. |

### 2.2 Changed functions

All keep the standard pattern: `SECURITY DEFINER`, fixed `search_path`, revoked from `PUBLIC` and `anon`, executable by `authenticated` only, and a re-check of session, password-change flag, organization and interface privilege inside. Errors use `28000`, `42501`, `23514`, `23505` and `P0002`.

| Function | Change |
|---|---|
| `wfo.fn_wfo_generate_payroll_run` (new version via a new migration) | Reads the compensation rows, then for each employee: (1) works out **PF wages** (greater of basic and 50% of total pay, if the accountant confirms); (2) looks up the effective EPF and EPS ceilings for the pay period, **prorating where a ceiling changes inside the period**; (3) writes employee PF, employer EPF, EPS, EDLI and admin lines with `borne_by` set correctly; (4) tests ESI against gross and writes ESI lines; (5) writes the gratuity provision as an employer-borne line that does not print; (6) fills `employer_cost`; (7) collects warnings. **With no rule rows it behaves as the current version.** Currency per legal entity (C14 fix) is a separate change in the same file. |
| `wfo.fn_wfo_set_payslip_line` / `fn_wfo_add_payslip_line` | The percentage recompute (`round(base × pct / 100, 2)`) must respect the ceiling: editing a PF line cannot push it above the capped amount unless the line is manual. A manual line stays `source = 'manual'` and is flagged in the audit trail as an override. |
| `wfo.fn_wfo_approve_payslip`, `fn_wfo_approve_payslips`, `fn_wfo_approve_payroll_run` | Refuse with a plain message (`23514`) if any rule the run used is `unverified` (decision D5), for everyone including organization admins. The maker-checker rule is unchanged. |
| `wfo.fn_wfo_set_employee_compensation` | Returns a warning object (not an error) when basic is below 50% of total pay. Optionally blocks, if the accountant asks for it. No change to what it stores. |
| `wfo.fn_payslip_document` | The document gains `employer_contributions[]`, `uan_last4`, and year-to-date PF. Older published snapshots lack them and the document builder treats absence as "not shown". |
| `wfo.fn_wfo_employee_pay_status` ("Ready to pay") | Adds missing items `UAN`, `PF_ELECTION` for India employees that have a PF rule in force. |
| `wfo.fn_wfo_payroll_setup_steps` | No change to the eight steps. Step 6 "Taxes and statutory" can show how many rules are verified. |

### 2.3 New functions (proposed names)

| Function | Purpose | Needs |
|---|---|---|
| `fn_wfo_save_employee_statutory_profile(p_employee_id, p_payload jsonb)` | HR saves UAN, PF election, VPF, ESI number, gratuity basis. Returns the masked row only. | UPDATE on the new HR interface |
| `fn_wfo_employee_statutory_profile(p_employee_id)` and `fn_wfo_my_statutory_profile()` | Masked read for HR, and an employee's own read-only view. | READ |
| `fn_wfo_ctc_breakup(p_annual_ctc numeric, p_params jsonb)` | **Read-only preview.** Returns the component rows, employer contributions, gross and estimated in-hand for an annual CTC. Writes nothing. Rates and the 50% floor come from rule rows; the HRA percentage and balancing-component name come from `p_params`. | READ on Compensation |
| `fn_wfo_apply_ctc_breakup(p_employee_id, p_annual_ctc, p_effective_from, p_params)` | Applies a previewed breakup by calling `fn_wfo_set_employee_compensation` once per component. It adds no new storage and no second compensation engine. | UPDATE on Compensation |
| `fn_wfo_payroll_pf_return(p_run_id uuid)` | One row per employee for the month: UAN, name, gross wages, EPF wages, EPS wages, EDLI wages, employee share, employer EPF, EPS, EDLI, days not paid (LOP). **The column order and rounding must be checked against EPFO's current ECR format; I have not seen that specification.** | READ + EXPORT |
| `fn_wfo_payroll_esi_return(p_run_id uuid)` | Same idea for ESI. | READ + EXPORT |
| `fn_wfo_payroll_rule_status(p_run_id uuid)` | Lists the rules a run used with their status; drives the amber chip and the approval refusal text. | READ |

## 3. Screen and button changes

For each screen: the **existing** controls (read from the code) and what is **added or changed**.

### 3.1 Workforce → People → Compensation (`WFO_HR_COMPENSATION`, `/wfo/people/compensation`)

Existing: Compensation Dashboard, tabs **Pay**, **Bank account**, **Tax profile**, a "Ready to pay" status, an "Employees needing setup" table with an Open link.

| Change | Detail |
|---|---|
| **Basic-pay warning** | On the Pay tab, below the component list, a chip "Basic is 27.8% of total pay; the labour code expects at least 50%". Amber, not red. Shown after save and in the table. Blocks only if the owner chooses to. |
| **Build from CTC** button | New secondary button on the Pay tab, beside the existing edit control. Visible with UPDATE. Opens the dialog in 3.2. |
| **Statutory** tab (India employees only) | New tab after Tax profile. Fields: **UAN** (masked, last four shown after save), **PF contribution** (two radio options: "On the wage ceiling" / "On actual wages"), **Voluntary PF %** (optional), **ESI number** (masked), **Gratuity** ("Standard (5 years)" / "Fixed-term (1 year)"), **Effective from**. Buttons **Save** and **Cancel**. Hidden for US employees. |
| **Needs setup table** | New "Missing" chips: "UAN", "PF election". The Open link goes to the Statutory tab for those. |
| **Interface** | New `WFO_HR_EMP_STATUTORY` row. HRADMIN gets READ, CREATE, UPDATE (the same shape as the tax profile); HRMANAGER READ. Through a `*_REVIEW.sql` file, because it changes grants. |

### 3.2 "Build from CTC" dialog (new)

Opened from Compensation → Pay. Follows the focus and keyboard behaviour of the existing payroll dialogs (the MFIN screens use `useDialogFocus`; the Workforce side needs the equivalent); closes with Escape; keeps the "Keep editing / Discard and close" guard when fields have changed.

```
Build from CTC
  Employee            Udaya Dwibhasyam (EMP-000003)
  Annual CTC          [ 12,00,000 ]      INR
  Basic               [ 50 ] % of CTC    (below 50 shows an amber warning)
  HRA                 [ 40 ] % of basic
  Employer PF         (•) at the wage ceiling   ( ) on actual wages
  Effective from      [ 2026-12-01 ]

  Preview                         Per month
  Basic                           50,000.00
  HRA                             20,000.00
  Special allowance (balancing)   24,595.00
  Gross salary                    94,595.00
  Company PF                       3,000.00
  Gratuity (4.81% of basic)        2,405.00
  CTC                          1,00,000.00
  Employee PF / PT / TDS (est.)   −3,000 / −200 / 0
  Estimated in-hand               91,395.00      [Estimate, not verified]

  [ Cancel ]   [ Apply as compensation ]
```

- The preview calls `fn_wfo_ctc_breakup`; nothing is saved until **Apply as compensation**, which needs UPDATE.
- The numbers above are the Annual CTC note's worked example and are the acceptance test for this dialog.
- The amber "Estimate, not verified" chip shows while any rule used is unverified.
- A "special allowance" balancing line is created as an ordinary compensation component.
- Whether CTC includes employer PF and gratuity is **an open owner decision** (PAYROLL-ENHANCEMENTS.md section 6). The dialog assumes the notes' definition.

### 3.3 Payroll → Setup (`MFIN_PAYROLL_SETUP`)

Existing: eight steps; Pay components is read-only.

| Change | Detail |
|---|---|
| **Pay components** | Stays read-only, subtitle unchanged ("How pay is built. Read only."). Adds a second table **Statutory rules in use**: rule, rate, ceiling, effective from, status chip (Verified / Unverified). A link "Manage rules" goes to Taxes and statutory → Rules. |
| **Taxes and statutory** step | Subtitle shows "N of M rules verified". The step's "Mark complete" marker stays a marker; it still checks no data. |

### 3.4 Payroll → Taxes and statutory (`MFIN_PAYROLL_STATUTORY`)

Existing: tabs **Obligations** and **Rules**; actions Add authority, Mark paid, Mark filed, Void, Payment sheet (CSV); a **State wage tax** section built as `WageTaxRulesSection`.

| Change | Detail |
|---|---|
| **Rules tab → "Provident fund and ESI" section** | New section modelled on `WageTaxRulesSection`: a table of rules with filters (country, status), buttons **Add rule** (CREATE), **Edit** (UPDATE, saves the organization's own copy), **Approve** (APPROVE). "Platform draft" rows are never edited. An approved rule is never changed: a change is a new dated rule. Nothing pre-filled. Inside the existing interface, so no new menu row. |
| **Rule form** | Rule code, rate or amount, ceiling, effective from, source note (required), verification status (read-only; set only by Approve). |
| **Obligations tab** | New authority rows once added: EPFO (due the 15th), ESIC (15th), TDS (7th). The due date comes from the authority's due-day rule, not from code. **Mark paid** keeps the required challan or reference number. New row action **Return data (CSV)** on EPFO and ESIC rows (EXPORT). |
| **US organizations** | The "Later" notice goes away once US rules exist. Obligations show Form 941 (quarterly return) and the FICA deposit schedule as a setting. |

### 3.5 Payroll → Run payroll (`MFIN_PAYROLL_RUN`, five steps)

| Step | Change |
|---|---|
| 2 People | Each person shows readiness chips: "UAN missing", "PF election missing", "Basic below 50%". These warn; they do not block Create draft run. |
| 3 Totals | Adds **Employer cost** next to Total payroll cost. A notice lists warnings from the generator. The existing "employees skipped (no compensation)" notice is kept. |
| 4 Review and approve | Amber **Estimate, not verified** banner while any rule is unverified, with the sentence "Approval is blocked until the accountant verifies these rules." |

### 3.6 Payroll → Pay runs (`MFIN_MONTHLY_PAYROLL`)

Existing: Generate Payroll, Approve All, Publish All, Export CSV, Cancel run, an Actions menu for selected rows, and a list of reasons next to disabled buttons.

| Change | Detail |
|---|---|
| **Summary strip** | New **Employer cost** tile. |
| **Disabled reasons** | A new line: "Approve All is disabled: tax rules used by this run are not verified." Same wording pattern as the others. |
| **Payslip drawer** | Employee deductions and employer contributions appear in two groups, the second headed "Employer contributions (not deducted from net pay)". Add line and Remove stay as they are. **No Approve or Publish button is added.** The drawer banner explains an override: "This amount was edited and differs from the rule." |
| **CSV register** | New columns for employer PF, EPS, EDLI, ESI and employer cost. Existing columns keep their order. |

### 3.7 Payroll → Reports (`MFIN_PAYROLL_REPORTS`)

| Change | Detail |
|---|---|
| **Provident fund return data** | Today an unavailable card (`key: null`, badge "Later"). It becomes available with action **CSV** (READ + EXPORT), backed by `fn_wfo_payroll_pf_return`. |
| **ESI contribution data** (new card) | Same pattern, `fn_wfo_payroll_esi_return`. |
| **Missing details** | Adds "UAN missing" and "PF election missing" to the existing report. |
| **Professional tax summary** | Unchanged here; still depends on the Telangana slab. |

### 3.8 Payroll → Home (`MFIN_PAYROLL_HOME`)

The **To do** list gains: "N employees have no UAN", "N rules are not verified". The tiles and charts are unchanged. The Pay by component donut gains employer contributions as a separate slice only when they exist.

### 3.9 Payslip (PDF, on-screen, My Payslips)

The India payslip layout the owner supplied stays as it is. New content is switched by template options in `field_options`, so no existing template changes unless the owner turns an option on.

| Option (proposed) | Effect |
|---|---|
| `showUan` | Adds the UAN (last four, masked) to the Employee Pay Summary. Default off. |
| `showEmployerContributions` | Adds a small "Employer contributions" block under the net-pay block. Default off. |
| Deductions column | PF, ESI, PT and TDS lines print in the existing deductions column whenever they exist. No layout change. |
| Year-to-date | The My Payslips YTD Deductions card lists PF beneath TDS. |

Employer-borne lines continue to print with the "(employer)" suffix the view-model already uses. Published payslips from before the change are unaffected.

### 3.10 My Profile → Statutory card (`WFO_MY_STATUTORY`, new)

A read-only card beside Tax profile in `MyBenefitsTab`: UAN (last four), PF election, VPF, gratuity basis. No edit control; changes go through HR (the owner's rule: no request flow until the request portal exists).

### 3.11 Not changed

Roles and the privilege model, the Post to ledger screen (it gains new account roles only when the posting files are applied), Tax forms, the payslip template picker, the bank sheet, the approval maker-checker rule, and the eight setup steps.

## 4. Behaviour before and after

| Case | Today | After (rules verified and switched on) |
|---|---|---|
| Udaya, October 2026 (gross 18,000) | PF 0, ESI 0, TDS 3,240, net 14,760 | Depends on the accountant's answers. Illustration in PAYROLL-ENHANCEMENTS.md section 8: net about 16,785 |
| Employee earning above the PF ceiling | Not applicable | Employee PF capped at 12% of the ceiling (₹3,000 at ₹25,000) unless the election is "On actual wages" |
| Run containing a pay period that straddles 17 Sep 2026 | Not applicable | Ceiling applied per day range, then summed |
| Run approved with an unverified rule | Allowed | Refused with a plain message |
| Basic below 50% | Saved silently | Saved, with an amber warning |
| Employee with no UAN | Not tracked | Chip in readiness; "Missing details" report lists them; PF return row flagged |
| Editing a PF line on a draft payslip | Recomputes from the percentage | Recomputes within the ceiling; a manual override is marked |
| US payslip, $5,000 pay | No FICA unless configured | Social Security 310.00, Medicare 72.50, employer match 382.50 |
| US hourly, 45 hours in a week | Overtime component only if entered | 1.5x on hours over 40 for non-exempt staff (needs an exempt flag; check whether the employment record already has one) |

## 5. Interfaces and privileges

| Interface | Status | Grants |
|---|---|---|
| `WFO_HR_EMP_STATUTORY` | new | HRADMIN CREATE/READ/UPDATE; HRMANAGER READ |
| `WFO_MY_STATUTORY` | new | EMPLOYEE READ |
| `MFIN_PAYROLL_STATUTORY` | existing | Gains rule Add/Edit/Approve under CREATE/UPDATE/APPROVE; EXPORT for the return CSV |
| `MFIN_PAYROLL_REPORTS` | existing | No change; the new cards use READ and EXPORT |
| `MFIN_MONTHLY_PAYROLL`, `MFIN_PAYROLL_RUN`, `MFIN_PAYROLL_HOME`, `MFIN_PAYROLL_SETUP` | existing | No change |

Grants reach existing holders only after `admin.fn_sync_role_holders(role_id)` runs for the role. `ORG_ADMIN` people already receive MFIN screens through `MFIN_ADMIN`. Only `DTS_CORE_ADMIN` and `ORG_ADMIN` may hold the four role-assignment screens; this change does not alter that. The two new WFO interfaces are added in a new migration, and the registry gets the matching `component_key` entries in the same release, with menu rows applied only after the deploy, as the earlier payroll files did.

## 6. Files that would change

| Area | Files |
|---|---|
| Database | New `supabase/ats-adoption/NN_*_PROPOSED.sql` files with rollbacks and VERIFY files: statutory profile table and functions; deduction-type extension; component-config columns; new generate and set-line versions; approval refusal; CTC preview and apply; PF and ESI return functions; rule-status function; interface rows (`*_REVIEW.sql` for grants). **Take the next free numbers after the program's reserved block (41–58), or fold the rule and engine changes into the planned C7, C12 and C14 files so there is one version of each function.** |
| Services | `wfo-payroll.service.ts`, `wfo-payroll-statutory.service.ts`, `wfo-payroll-reports.service.ts`, `wfo-benefits.service.ts`, `wfo-compensation.service.ts`; a new statutory-profile service. |
| Screens | `CompensationDashboard.tsx`, `CompensationPage.tsx`, `EmployeeProfile.tsx`, `MyBenefitsTab.tsx`; `RunPayrollScreen.tsx`, `MonthlyPayrollScreen.tsx`, `PayslipDetailDrawer.tsx`, `PayrollHomeScreen.tsx`, `SetupScreen.tsx`, `StatutoryScreen.tsx`, `ReportsScreen.tsx`; a new PF and ESI rules section next to `WageTaxRulesSection.tsx`; a new CTC dialog. |
| Payslip | `payslip-document.ts`, `PayslipDocument.tsx`, `PayslipOnScreen.tsx`, `payslip-view.ts`. |
| Registry | `mfin-component-registry.ts` and the WFO equivalent only if a new interface needs a new `component_key`; no dynamic import. |
| Documents | Update `PAYROLL-RUNBOOK.md`, `PAYROLL-USER-GUIDE.md` (Q23 "PF is not applied" is then wrong; add questions for the Statutory tab, CTC builder, rules, PF return) and `docs/extractionsFromPayroll.md`. |

## 7. Tests

- **Golden cases** from PAYROLL-ENHANCEMENTS.md section 7: ₹12 lakh CTC, PF wages ₹20,000, the September 2026 split, the US $5,000 paycheck, the Social Security base crossing.
- **No-rules regression:** a run generated with no PF, ESI or gratuity rules equals the current October result to the paisa.
- **Ceiling:** below, at and above; election on ceiling and on actual wages; a pay period straddling a ceiling change.
- **Approval:** refused with an unverified rule, allowed after Approve on the rule; maker-checker unchanged.
- **Override:** a manual PF line is not reset by an edit elsewhere and is marked in the audit trail.
- **Privilege:** each new function checked with and without its privilege, and across organizations; a screen that hides a control is not security, so the database refusal is tested.
- **Secrecy:** UAN and ESI number never appear in a log call or an error message (copy the existing PAN test in `wfo-compensation.service.test.ts`).
- **Screens:** the Statutory tab, CTC dialog, rule section and new report cards each get a loading, error with Retry, and empty state test; a failed read never looks like an empty result.
- **Payslip:** options off leaves the PDF identical; options on adds only the new blocks; a pre-change published snapshot still renders.

## 8. Rollout order

1. Decisions and the accountant's answers (PAYROLL-ENHANCEMENTS.md section 6).
2. Rule tables and rows, entered `unverified` (C7, C12).
3. Statutory profile table, functions and the HR tab, so UANs can be entered before any run needs them.
4. Engine version, deduction types, warnings. Deploy with no rule rows: nothing changes.
5. Rules screen, then the accountant's verification (C13) turns rules `verified`.
6. Run screens, Pay runs, drawer, payslip options, My Profile card.
7. PF and ESI return CSVs and the Obligations rows.
8. CTC builder.
9. Parallel India run for two months against the accountant's figures (C26), then switch on for a real month. The standing rule holds: no real month is approved before the accountant verifies the rules, and the November 2026 draft in org 181 stays a test.

## 9. Open items

- The three owner decisions in PAYROLL-ENHANCEMENTS.md section 6 (CTC definition, Udaya's seed structure, the CTC-builder change request).
- Whether a basic-below-50% case should warn or block.
- The ECR and ESI return formats, which I have not seen.
- Whether the US employment record has an exempt or non-exempt flag.
- Whether the `PAYROLL_ADMIN` role should see the new rules section; per the 17 Nov snapshot it holds `MFIN_MONTHLY_PAYROLL` and `MFIN_TAX_FORMS` but not the other payroll screens.
- Which of the existing migrations are applied on production. The 10 Nov live audit and the repository disagree in places, and I did not query the database.
