# Payroll runbook

Read `docs/payroll/PAYROLL-BUILD-BRIEF.md` for the decisions behind this. Everything below runs in the app unless it says SQL, and SQL is pasted by the owner into the Supabase SQL Editor.

**Status on 2 Nov 2026 (read this first).**

| State | Files |
|---|---|
| Applied on production and verified | 12 to 18, 20, 20b, 24, 25, 26 (earlier); 27, 28 (people pay data); 31, 32, 33, 34 (Run payroll, Pay runs, single approver) |
| Written and tested locally, NOT applied | 29, 30 (Compensation menu rows and grants); 35 (Payroll home), 36 (calendar), 37 (reports and bank sheet), 38 (statutory), 39 (cascade), 40 (menu rows) |
| Waiting on the owner | 19 and 23 (payslip templates), logo uploads, the two Udayas, PAYROLL_ADMIN org-assignable |

Decisions of 2 Nov 2026 that shape everything below: organization admins do everything in payroll, including approval (one person, one account); organization admins get every new screen through MFIN_ADMIN (MFIN screens) or WFO_ADMIN (Workforce screens), not through ORG_ADMIN; HRADMIN edits pay, bank and tax, HRMANAGER views only; nobody changes their own pay, bank account or tax profile; PAYROLL_ADMIN gets nothing new; there is no request flow of any kind yet.

## Run sheet (database)

Paste each file into the Supabase SQL Editor one at a time, then its VERIFY. Every file is one transaction with a preflight, so a failure changes nothing: paste the message to Claude Code and stop. After each success tell Claude Code "applied N" and it copies the file into `supabase/migrations` (the ledger version a file inserts is the timestamp in that copy's name). Files 17 and 22 are review files: they are not migrations and write no ledger row. Order: 12, 13, 16, 17, 22 (optional), 15, 18, 19, 20, 20b.

**Status (30 Oct 2026): applied to production: 12, 16, 13 (as committed in 61e2b24), 17 in its trimmed form (PAYROLL_ADMIN only) 15 (verified: 6 component rows, 7 compensation rows, Udaya 18,000, Poorna 10,000) 18 (verified: `template_type` present, all 7 existing templates INVOICE, new layout check and per-type default index in place, render model and schedule save patched, `fn_mfin_rip_generate` unchanged at md5 `f0bc2bd8…`), 20 (verified: download log with RLS on and no grants, four functions byte-identical to the file, only the three public ones executable by signed-in users) and 20b (verified: cascade function md5 `e6ff9fc3…`, clears payroll rows first). Next: the app steps (enable `PAYROLL_ADMIN` for org 181, assign it, sign in once), deploy this branch, then 19.** Migration copies exist for 12, 13, 15, 16, 18, 20 and 20b (17 and 22 are review files, no migration). One existing rule is unchanged: the `check_payslip_lock` trigger still stops deletion of lines on published payslips, so an organization holding published payslips (org 181, once published) cannot be deleted.

| # | File | What it changes | VERIFY should show | Rollback file (`supabase/ats-adoption/rollbacks/`) | If the VERIFY differs |
|---|---|---|---|---|---|
| 1 | ✅ applied · `12_payroll_stage1_interface_registration_PROPOSED.sql` (ledger `20261020110000`) | Adds the Monthly Payroll screen to MFIN and moves the Payroll module to sit after Documents. | Modules in order: Documents 60, Payroll (`MFIN_PAYROLL`) 65, Administration 70. One row: `MFIN_MONTHLY_PAYROLL`, `/mfin/payroll/monthly`, `mfin.payroll.monthly`, module 26, status true. | `12_..._PROPOSED_rollback.sql` | Payroll still 99 or two rows: the file did not commit; send the error. A module between 60 and 70 stops the preflight (`PAYROLL_STAGE1_DRIFT`). |
| 2 | ✅ applied · `13_payroll_stage2_functions_PROPOSED.sql` (ledger `20261020120000`) | Creates the 12 payroll functions and 3 internal helpers. No table changes. | 15 rows. `anon_exec` and `public_exec` false on all 15; `authenticated_exec` true on the 12 granted functions and false on `fn_payslip_recalc`, `fn_payslip_publish_core`, `fn_payroll_run_roll_status`. | `13_..._PROPOSED_rollback.sql` | Any `anon_exec` true: stop, do not continue. Fewer than 15 rows: the file did not commit. |
| 3 | ✅ applied · `16_payroll_export_privilege_PROPOSED.sql` (ledger `20261030160000`) | Adds the `EXPORT` privilege. | `EXPORT` in the privilege list, status true. | `16_..._PROPOSED_rollback.sql` | Missing: send the error (`PAYROLL_EXPORT_DRIFT` means it already existed or DOWNLOAD is missing). |
| 4 | ✅ applied (trimmed) · `17_payroll_roles_REVIEW.sql` (review file, no ledger row) | Creates `PAYROLL_ADMIN` (global, MFIN) with its MFIN `role_application` and the eight payroll privileges on Monthly Payroll. **Only that role**: `ORG_ADMIN` cannot hold MFIN screens (live rule: a role may hold only screens of its own application), so ORG_ADMIN people who need payroll are assigned `PAYROLL_ADMIN`. | ONE role, `PAYROLL_ADMIN`, 8 rows (APPROVE, CREATE, DELETE, DOWNLOAD, EXPORT, PUBLISH, READ, UPDATE); role application 4, active; 0 holders and 0 organizations until you do the next steps; `org_admin_payroll_grants` 0. | `17_..._REVIEW_rollback.sql` (deletes only PAYROLL_ADMIN's rows and the role; refuses while anyone holds it) | A second role or `FULL_ACCESS`: stop. After it: in the app, (1) enable `PAYROLL_ADMIN` for org 181, (2) assign it to payroll users and to ORG_ADMIN people who need payroll (they assign it to themselves), (3) each signs in once. If a holder does not see Payroll, open Role Permissions, Payroll Admin, and Save its grants. |
| 5 | `22_role_screen_lockdown_REVIEW.sql` (optional, review file) | Switches the four role-assignment screens off for `CREATE001` (2 people), `ROLL001` (1) and `READ01` (0). **`ADMIN` is not touched** until you have checked who the org 2 login is. Read the first listing before committing. | Holders of the four screens: `DTS_CORE_ADMIN`, `ORG_ADMIN` and `ADMIN` only. | `22_..._REVIEW_rollback.sql` (paste the statement the file printed) | Another role listed: it was not in the file's scope; leave it and tell Claude Code. |
| 6 | ✅ applied · `15_dts_pvt_payroll_seed_PROPOSED.sql` (ledger `20261030150000`) | Seeds org 181: 6 payroll component rows and 7 compensation rows (Udaya, Poorna). | 6 component rows; 7 compensation rows; totals Udaya 18000 / 3240 / 14760 and Poorna 10000 / 1800 / 8200; runs 0, payslips 0. | `15_dts_pvt_payroll_seed_PROPOSED_rollback.sql` (refuses once payroll runs exist) | A different total: do not generate a run; send the output. |
| 7 | ✅ applied · `18_invoice_template_type_PROPOSED.sql` (ledger `20261030180000`) | Adds `template_type` to the invoice template table and patches two invoice functions so an invoice never picks a payroll template. The app's `listInvoiceTemplates` filter ships with it. | `template_type` text, default `'INVOICE'`, not null; every row INVOICE / CLASSIC; `patched` true for the render model and the schedule save, false for `fn_mfin_rip_generate` (unchanged on purpose). | `18_..._PROPOSED_rollback.sql` (run 20b, 20 and 19 rollbacks first) | `PAYROLL_TEMPLATE_DRIFT` with an md5: a live invoice function changed since the 2026-10-30 snapshot; stop and send the md5. Then open an org 181 invoice preview: it must be unchanged. |
| 8 | `19_payroll_template_preset_PROPOSED.sql` (ledger `20261030190000`) — **only after 18** | Adds the preset payslip template for org 181. | The existing `CLASSIC` row (INVOICE) untouched, plus `PAYSLIP_IN` (PAYROLL, PAYSLIP, default, ACTIVE). | `19_..._PROPOSED_rollback.sql` | Refuses unless 18 ran. Wrong header text: tell Claude Code; a correction is a new file. |
| 9 | ✅ applied · `20_payslip_download_PROPOSED.sql` (ledger `20261030200000`) | Creates the download log and the payslip template, document and register functions. | 4 rows; `anon_exec`/`public_exec` false; `authenticated_exec` true for `fn_payslip_templates`, `fn_payslip_document`, `fn_payroll_register`, false for `fn_payslip_access`; log table `rls_on` true, `authenticated_can_read` false. | `20_..._PROPOSED_rollback.sql` (run 20b's rollback first) | Any anon/public true: stop. Run the whole-database check query: expect `1, 12, 3, 1, 1, 6, 7, 1, 1`. |
| 10 | ✅ applied · `20b_payroll_cascade_PROPOSED.sql` (ledger `20261030201000`) | Makes organization deletion also remove payroll data. | `patched` true and a `current_md5` different from `e7c832dd8d10eb10b42b5145f20f96cb`. | `20b_..._PROPOSED_rollback.sql` (checks the restored md5) | `PAYROLL_CASCADE_DRIFT`: the live function changed; stop and send the md5. |

Afterwards run `payroll_final_audit_READONLY.sql`: every row OK except check 11 (role screens) until file 22 is run.

## Run order from here (31 Oct 2026)

Files **23 and 19** are written and tested on a local stand-in only; neither is applied. Files 24 (commit 944a406), 25 and 26 were applied on 31 Oct 2026. Paste each into the SQL Editor yourself, run its VERIFY, then tell Claude Code "applied N" so it adds the migration copy (24, 25, 26, 23, 19 each record their own ledger row).

| Step | What | Notes |
|---|---|---|
| 1 | Run `24_org_admin_full_access_PREVIEW_READONLY.sql` | Read-only: exact rows file 24 would add per role. Read it before step 2. |
| 2 | ✅ applied 31 Oct 2026 (ledger `20261031100000`, VERIFY clean: 516 role grants, 68 per-screen rows, 9 triggers; the PAYROLL_ADMIN org_assignable step was skipped by the live role guard, so `PAYROLL_ADMIN` is still not org-assignable) · `24_org_admin_full_access_REVIEW.sql` | Org admins get every screen of their organization, including Payroll, automatically; backfills the org 180 gap; makes `PAYROLL_ADMIN` org-assignable. Rollback in `rollbacks/`. |
| 3 | ✅ applied 31 Oct 2026 (ledger `20261031120000`, VERIFY clean) · `25_missing_employees_PROPOSED.sql` | Six employees in org 181, EMP-000012 to EMP-000017. No logins, no compensation. Afterwards Generate reports **15** employees skipped, not 9. |
| 4 | Deploy this branch (the app) | Needed before 19 and 23: the app filters invoice templates by type, and carries the organization-logo and basic-payslip code. |
| 5 | `19_payroll_template_preset_PROPOSED.sql` (org 181, India layout) | Confirm the header text first (company name, address, CIN). Without it org 181 prints the basic payslip. |
| 6 | `23_dts_llc_payroll_template_PROPOSED.sql` (org 178) | Address and EIN are blank until supplied; the UPDATE to fill them is in its header. |
| 7 | Upload the logos in the app (below) | Each organization uploads its own. |

**People > Compensation database files (S1a, written 2 Nov 2026, NOT applied, waiting for review).** Apply in this order, each in the SQL Editor, then its VERIFY: `27_payroll_people_data_PROPOSED.sql` (ledger `20261102100000`: bank-account and tax-profile tables, four functions, replaced compensation policies, the own-record rule) then `28_payroll_people_cascade_PROPOSED.sql` (ledger `20261102110000`: organization deletion learns the new tables; before applying, re-read the cascade function's md5 and compare with the guard value in the file, currently `e6ff9fc3587842252331fb4eec5b0fb8`). Both are safe before the app is deployed (no menu or grant changes). Rollback in reverse: 28, then 27 (27's rollback refuses while bank or tax rows exist).

**Run payroll and Pay runs (S2, written 2 Nov 2026, NOT applied).** Files: `31_payroll_readiness_PROPOSED.sql` (ledger `20261102130000`; needs file 27; the wizard's "who is ready" function, flags only), `32_payroll_runs_label_PROPOSED.sql` (`20261102140000`; the menu label "Monthly Payroll" becomes "Pay runs"; droppable; safe before or after the deploy), `33_payroll_single_approver_PROPOSED.sql` (`20261102150000`; **relaxes a financial control by the owner's decision of 2 Nov 2026: one person, one account.** An organization admin may approve a run they generated; everyone else is still refused; guarded by md5 `78b7136de226f8faf54605974eef1971`; DROP IT OR RUN ITS ROLLBACK WHEN A SECOND APPROVER EXISTS) and `34_payroll_run_interfaces_PROPOSED.sql` (`20261102160000`; the Run payroll menu row; apply ONLY after the app is deployed). Order: 27 (S1a), 31, 32 and 33 as wanted, deploy the app, 34, then its VERIFY (it reports what MFIN_ADMIN holds on the new row; WFO_ADMIN and ORG_ADMIN are other applications and show nothing there; organization admins reach Payroll as MFIN_ADMIN holders). PAYROLL_ADMIN gets nothing new, so it does not see Run payroll unless an administrator grants it. Never approve or publish the November draft (an approved run can never be cancelled, and the tax method is not confirmed). Test approval on a local database only.

**People > Compensation app and menu (S1b, written 2 Nov 2026, NOT applied).** Order: (1) files 27 and 28 above; (2) deploy the app (it carries the Compensation page, registered as `wfo.people.compensation`); (3) `29_payroll_compensation_interfaces_PROPOSED.sql` (ledger `20261102120000`: the page `WFO_HR_COMPENSATION` and the tabs `WFO_HR_EMP_BANK`, `WFO_HR_EMP_TAX`; apply ONLY after step 2) then its VERIFY, which reports what WFO_ADMIN holds on the three rows (expected FULL_ACCESS, PUBLISH, DOWNLOAD, IMPORT, EXPORT; if any is missing, stop and report); (4) `30_payroll_compensation_grants_REVIEW.sql` (HRADMIN: read on the page, read/create/update on bank and tax; HRMANAGER: read on all four; two sections, drop either), then in the app open Access Control > Role Permissions > HR Admin and HR Manager and Save each unchanged so the holders get their screens, then its VERIFY. Organization admins see the screens as WFO_ADMIN holders (ORG_ADMIN belongs to the ROOT application and cannot hold Workforce screens). Nobody can change their own pay, bank account or tax profile; the screen says so and the database refuses.
| 8 | ✅ applied 31 Oct 2026 (ledger `20261031110000`, VERIFY clean: 6 deferred guards, 13 internal functions none client-callable, 0 missing grants, row counts unchanged) · `26_org_admin_full_access_lock_REVIEW.sql` | The rule is now automatic and locked. The refusals themselves were proven only on the local stand-in; they have not been exercised on production, and should not be tried there. |

### Uploading an organization logo (nothing to deploy)

*Update 2 Nov 2026: once files 36 and 40 are applied and the app is deployed, the same upload is also in **Payroll > Setup > Company and logo**, with a payslip header preview. It uses the same uploader, bucket and rule, so the logo is the same everywhere.*

Who: a person with UPDATE on **Organizations** in Administration (organization admins have it). Where: **Administration > Organizations**, open the organization's row, **Edit**, the **Organization Logo** field, **Upload** (or **Replace**). Limits: PNG, JPG or WebP, 5 MB (the field does not accept SVG; the payslip can still draw an SVG that was stored another way). The file is stored in the public `organization-logos` bucket at `<organization id>/logo.<ext>` and `logo_updated_at` is set, which refreshes every payslip. Do it once for org 181 (DTS PVT LTD) and once for org 178 (DTS LLC). Which brand file belongs to which organization is not known to Claude Code: the two files in `docs/brand-assets/unassigned/` are Druthion marks (an icon alone and the icon with the word "Druthion"), neither is labelled DTS PVT LTD or DTS LLC. Both are square 1254 px images on a white background; for the payslip a wide logo cropped tight to its artwork prints larger than a square one (the PDF fits it into 40 mm by 16 mm).

### A new organization (automatic)

An organization with no payroll template prints the **basic payslip**: organization name, organization logo (if uploaded), currency, earnings, deductions, net pay, nothing country-specific. Its first admin holds Payroll through MFIN_ADMIN the moment the organization has MFIN, with no step. Payroll still needs compensation rows and component rows (SQL today) before a run produces payslips, and a second MFIN_ADMIN or PAYROLL_ADMIN person to approve.

## The monthly routine

Menu order in MFIN > Payroll: **Payroll home, Run payroll, Pay runs, Taxes and statutory, Reports, Setup**.

1. **Payroll home.** Read the "next thing to do" button and the to-do list (people without pay, bank account or tax profile). HR fixes those in Workforce > People > Compensation.
2. **Run payroll.** Pick the month. Step 2 lists who is in the run and who is skipped (no pay set). Step 3: **Create draft run**. This is the only write; moving between steps creates nothing. If the month already has a run, the wizard continues it.
3. **Pay runs.** Review and, if needed, edit the draft payslips. An organization admin may then press **Approve All** even for a run they created (the run shows "Prepared and approved by the same person"). Anyone else needs a second person. Then **Publish All**. Cancel is possible only while everything is a draft.
4. Employees see their payslip in **My payslips** (Workforce) and download the PDF.
5. **Reports.** Register as CSV or PDF, variance to the last run, payslip status, deduction summary, run audit trail; for an approved run the **bank payment sheet**.
6. **Taxes and statutory.** After approval each authority's obligation appears with its due date (from the Rules tab). Record each payment (date, amount, challan or reference) and each filing (period, acknowledgement, date).

Run status: `draft` -> `processing` (every payslip approved) -> `processed` (every payslip published). One non-cancelled run per organization per month. An approved run can never be cancelled. Never approve or publish a test month on production.

## Who holds payroll, and why nobody else does

Only `PAYROLL_ADMIN` holds the eight privileges (CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD, EXPORT) on `MFIN_MONTHLY_PAYROLL`; `ORG_ADMIN` cannot (a role may hold only screens of its own application), so ORG_ADMIN people who need payroll are assigned `PAYROLL_ADMIN`. HR staff hold no payroll or MFIN role: they see their own profile and My Payslips (`EMPLOYEE` has READ and DOWNLOAD on `WFO_MY_PAYSLIPS`). `HRADMIN` has no `role_application` and cannot be assigned. Only `DTS_CORE_ADMIN` and `ORG_ADMIN` should assign roles or edit grants; `22_role_screen_lockdown_REVIEW.sql` switches the screens off for the legacy roles CREATE001 (2 people, org 180), ROLL001 (1 person, org 180) and READ01 (nobody). It deliberately leaves the legacy role `ADMIN` (1 person, org 2 Druthion Platform Operations, possibly a platform operator login) untouched until the owner confirms who that is.

**Update (2 Nov 2026).** Organization admins reach every ManageFinance screen as MFIN_ADMIN holders (files 24, 26 and the automatic grant when a row is inserted), and file 33 lets an organization admin approve a run they generated. Workforce screens (Compensation) come to organization admins through WFO_ADMIN. PAYROLL_ADMIN gets none of the new screens (Payroll home, Taxes and statutory, Reports, Setup, Run payroll, Compensation) unless an administrator grants them later. To give a non-admin payroll person these screens, create a custom role (a later change).

### When something is wrong

| Symptom | Likely cause | What to do |
|---|---|---|
| New Payroll screens are missing from the menu | File 40 not applied, or the app not deployed, or the user lacks MFIN_ADMIN | Check the ledger for 20261102220000; run file 40's VERIFY |
| A new screen shows a database error on load | Its file (35 to 38) is not applied | Apply it, then reload |
| Run payroll or Home cannot load | Files 31 or 35 missing | Apply them |
| "That record is not in your active organization." | Wrong organization active | Switch organization and retry |
| Bank sheet: "Only an organization admin or a finance admin can see full account numbers." | No ORG_ADMIN or FINAD role in that organization | Not a bug; assign the role through the normal process |
| Bank sheet: "Too many bank sheet downloads." | More than 20 in 10 minutes | Wait 10 minutes |
| "Payments can only be recorded for an approved run" | Run is still a draft | Approve it first (never a test month on production) |
| Statutory row says "Due date not set" | The authority has no payment due day | Taxes and statutory > Rules > Edit |
| Nothing appears under Taxes and statutory | No authority, or no deduction line matches the authority's statutory codes, or no approved run | Add the authority and its codes in Rules; check the run is approved |
| Pay date empty on Home | No calendar saved | Setup > Pay calendar |

## Cancel a draft run

Press **Cancel run** while every payslip is still draft. It removes the payslips; the month can be generated again. An approved or published run cannot be cancelled.

## Change the TDS rate (SQL, owner runs it)

```sql
update wfo.wfo_payroll_component_config
set percentage = 18, updated_at = now()
where organization_id = 181 and component_type = 'tds' and component_category = 'deduction';
```
It applies to runs generated afterwards; draft payslips recompute the next time a line is edited.

## Add or change an employee's compensation (SQL)

One row per component (`basic`, `hra`, `transport_allowance`, `other_allowance`, `wellbeing_subsidy`, `bonus`; any other type becomes an "other" earning). To change an amount, end the old row (`effective_to`) and insert a new one.

```sql
insert into wfo.wfo_employee_compensation (organization_id, employee_id, compensation_type, amount, currency_code, effective_from, change_reason, status)
values (181, '<employee uuid>', 'transport_allowance', 6500, 'INR', date '2026-11-01', 'revision', true);
```

## Add or change a payroll template (SQL)

Payroll templates live in `mfin.invoice_template` with `template_type = 'PAYROLL'` and `layout_code = 'PAYSLIP'`. Keys in `field_options`: `variant` (`IN` or `US`), `registrationLabel` (CIN or EIN), `registrationValue`. `issuer_display_name` is the company name, `issuer_address_lines` the address (at most 6), `footer_text` the footer, `logo_path` the logo in the same storage invoices use. **One active default per legal entity and type** (`ux_invoice_template_default`).

```sql
update mfin.invoice_template
set issuer_address_lines = array['New address line 1', 'New address line 2'], logo_path = '<storage path>', updated_at = now()
where organization_id = 181 and template_code = 'PAYSLIP_IN' and template_type = 'PAYROLL';
```
With no active PAYROLL template the PDF prints the organization name only.

## Payroll home, Setup, Reports and Taxes and statutory (files 35 to 40, written 2 Nov 2026, NOT applied)

Every file is in `supabase/ats-adoption/` with a `_VERIFY.sql` and a rollback in `rollbacks/`. Each is one transaction with a named preflight, so a failure changes nothing. No file writes a grant.

**Order: 35, 36, 37, 38, 39, then deploy the app, then 40.** Files 35 to 39 come before the deploy because the screens call their functions; file 40 (the menu rows) comes after, because a menu row the app cannot render is a dead link. Before 40, nobody sees the new screens even with the code deployed.

| File | Ledger | What it adds | Notes for the person applying |
|---|---|---|---|
| 35 `payroll_home_summary` | 20261102170000 | `wfo.fn_payroll_home_summary` | Approved runs only. No personal data in the result |
| 36 `payroll_calendar` | 20261102180000 | `wfo.wfo_payroll_calendar`, `fn_wfo_save_payroll_calendar`, `fn_wfo_payroll_calendar_periods`, `fn_payroll_setup_summary` | No saved calendar means zero periods; screens fall back to calendar months. Direct table writes are revoked |
| 37 `payroll_reports` | 20261102190000 | Eight report functions; the download log accepts kind `bank_sheet` | **Security review first: the bank sheet returns full account numbers.** Preflight refuses unless `mfin.fn_mfin_bank_decrypt(bytea)` and `mfin.fn_mfin_can_reveal_bank(bigint,text)` are live and the log check is exactly the two-value one |
| 38 `payroll_statutory` | 20261102200000 | Authorities, payments, filings tables (empty) and six functions | No rate, slab or date in the file |
| 39 `payroll_setup_statutory_cascade` | 20261102210000 | Organization deletion removes the four new tables' rows | **Re-read the cascade md5 first** (`select md5(pg_get_functiondef('admin.fn_delete_organization_cascade(bigint,text,text)'::regprocedure));`). The file expects 4f445e2b218d71911c4e50ccfa406f38; if it differs, stop. Needs 28, 36 and 38 |
| 40 `payroll_pages_interfaces` | 20261102220000 | Menu rows: Payroll home (5), Taxes and statutory (20), Reports (30), Setup (40) | Only after the deploy. Resulting menu: Payroll home, Run payroll (8), Pay runs (10), Taxes and statutory, Reports, Setup |

### After each file

1. Paste the file, then its VERIFY, and read it. The VERIFY reports; it asserts nothing.
2. Tell Claude Code "applied NN" so it copies the file into `supabase/migrations` (never before).
3. After file 40, read the VERIFY's second result set: **MFIN_ADMIN must hold FULL_ACCESS, PUBLISH, DOWNLOAD, IMPORT and EXPORT on each of the four rows.** WFO_ADMIN, ORG_ADMIN and PAYROLL_ADMIN are expected to hold nothing (a role may hold only screens of its own application). If MFIN_ADMIN is missing any, stop and report; never grant by hand.

### Smoke test after file 40 (organization admin, production)

Follow the acceptance script in `docs/payroll/PAYROLL-USER-GUIDE.md` (section "Validation checklist, v2"). Never approve or publish the November 2026 draft or any real month as a test.

### Rollback order

40, then 39, then 38, 37, 36, 35 (and 34 downwards as in the S2 notes). Rules baked in: 40 removes its rows and every grant pointing at them; 39 restores the cascade text and re-checks its md5 (4f445e2b…); 38 and 36 refuse while their tables hold rows; 37 restores the two-value log check and **refuses while any `bank_sheet` audit row exists** (archive those rows deliberately first).

### Operating the bank sheet (file 37)

* Who: a usable account holding READ, DOWNLOAD and EXPORT on Reports **and** an active ORG_ADMIN or FINAD role in the organization. Only for a run in processing or processed.
* Every call writes one row to `wfo.wfo_payroll_download_log` (kind `bank_sheet`, run, actor, time) before anything is returned. The row never holds a number. At most 20 calls per user in 10 minutes.
* To review who downloaded (SQL Editor, read only):
```sql
select l.created_at, l.actor_auth_user_id, l.run_id, r.payroll_month
from wfo.wfo_payroll_download_log l join wfo.wfo_payroll_run r on r.run_id = l.run_id
where l.kind = 'bank_sheet' and l.organization_id = 181 order by l.created_at desc;
```
* The register export (`register_csv`) is logged on every call, including when someone only opens the register on screen.

### Where each setting is changed now

| Setting | Where | Who | Notes |
|---|---|---|---|
| Company logo for payslips | Payroll > Setup > Company and logo (same uploader and bucket as Administration > Organizations) | Update on Organizations | PNG, JPG or WebP, 5 MB. One source: Administration shows the same logo |
| Company address | Not editable in either screen today | n/a | The payslip prints an address only when a payslip template carries one (SQL, see "Add or change a payroll template") |
| Pay calendar (cut-off, pay date, reminder) | Payroll > Setup > Pay calendar | Create or Update on Setup | Shown on Setup and Payroll home only. It does not change how a run is generated or what a payslip prints. No holiday calendar |
| Pay, bank account, tax profile of a person | Workforce > People > Compensation (needs files 29 and 30) | HRADMIN edits, HRMANAGER views | Nobody edits their own. Bank and PAN are encrypted; only the last 4 digits show |
| Pay components and tax rates | SQL only (below) | Owner | Setup shows them read only, with "Not confirmed by your accountant" |
| Authorities, statutory codes and due-date rules | Payroll > Taxes and statutory > Rules | Create or Update on Taxes and statutory | Data from the accountant. Nothing is pre-filled |
| Payments and filings | Payroll > Taxes and statutory > Obligations | Update | A mistake is voided with a reason, never deleted |

## Known limits

LOP days are 0 (no attendance link). Professional Tax prints 0.00 until the Telangana slab is supplied. TDS is a flat 18% of gross, not a slab computation. No US seed or US rates. No template editor screen. Without the Noto Sans files in `src/features/wfo/payslip/assets/` the PDF uses Helvetica and "Rs." instead of the rupee sign.

**Not built (2 Nov 2026):** ledger posting; salary payment records (nothing ever sets a run to `paid`); year-end tax certificates; US payroll rules (the Statutory screen shows "Later" for a USD organization); a server-made PDF (reports use the browser's print dialog); a holiday calendar; reconciliation (design only, `docs/payroll-prototype/RECONCILIATION-DESIGN.md`); editing the company address; pay groups, a second approver and custom roles; any request flow.
