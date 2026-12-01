# Payroll Day-One Build Guide

Oct 30, 2026 (corrected Oct 31, 2026) · @DTS

## Corrections of 31 October 2026 (read this first)

This guide was written on 30 October, before the points below were found on the live database. Where the text further down disagrees with this section, this section wins. The numbered files and prompts further down are kept as they were run.

1. **Rule: the organization admin has full access to every screen of its organization.** The organization admin is the head of the organization. The platform gives every organization admin the Organization Admin role plus the default administrator role of every application the organization has (`MFIN_ADMIN` for MFIN, `WFO_ADMIN` for WFO, `DRUTHIAI_ADMIN` for Dhruti.ai). Nobody can reduce this, and every new screen, privilege or role is granted to organization admins automatically. Files 24 and 26 build and lock this rule, and both were applied to production on 31 October 2026 (ledger 20261031100000 and 20261031110000). Before they were applied, screens registered after the grants were made, such as Monthly Payroll, were not covered.
2. **Why payroll was the gap.** `MFIN_ADMIN` holds a grant on 49 of the 50 MFIN screens; the missing one is Monthly Payroll (`MFIN_MONTHLY_PAYROLL`), registered after those grants were made. Also, `FULL_ACCESS` covers create, read, update, delete and approve (read from the live privilege function on 31 October), but never PUBLISH, DOWNLOAD, EXPORT or IMPORT, and the privilege check has no administrator bypass, so those four need explicit rows. File 24 adds them for every screen, so organization admins can approve, publish, download and export payroll.
3. **Note on file 17.** The `ORG_ADMIN` role row belongs to Administration, and the platform's validator lets a role hold only screens of its own application (`admin.fn_is_valid_role_interface`, migration 20260930353000). The database therefore refused the full form of file 17 (`Interface 153 cannot be granted to role 13`) and rolled it back. This does not limit organization admins, who reach MFIN screens through `MFIN_ADMIN`. File 17 was applied in a trimmed form that creates `PAYROLL_ADMIN` only.
4. **Payroll roles after file 24:** `MFIN_ADMIN` (held by organization admins) and `PAYROLL_ADMIN` (payroll staff who are not admins) end up with the same eight payroll privileges; nobody else. `PAYROLL_ADMIN` holds eight explicit rows. `MFIN_ADMIN` gets create, read, update, delete and approve through `FULL_ACCESS`, plus explicit publish, download, export and import rows (file 24). The database checklist line that says "none holds FULL_ACCESS" therefore applies to `PAYROLL_ADMIN` only. Wherever the text below says "`PAYROLL_ADMIN` and `ORG_ADMIN`", read "`PAYROLL_ADMIN` and `MFIN_ADMIN`".
5. **Two people are still needed for a run.** The approver must differ from the person who generated the run, and that rule applies to administrators too. Today: organization 181 has manaswini and ravindrak; organization 178 has havisharma and udayavpsb.
6. **Employees:** file 25 (applied to production on 31 October 2026, ledger 20261031120000) created the six missing employees in organization 181 (EMP-000012 to EMP-000017) without pay figures. They have no compensation rows, so the October totals (28,000 / 5,040 / 22,960) do not change, but the "skipped employees" notice in acceptance step 1 rises from 9 to 15.
7. **Logos and templates (being built):** the payslip header uses the template's logo if one is set, otherwise the organization's own logo from the Organization screen. An organization with no template still gets a clean basic payslip. File 19 (India preset for 181) and file 23 (DTS LLC) are optional presets on top; both are written and checked against production, and are applied after the app is deployed.
8. **Deferred by the owner:** the Access Control role screen will change from checkboxes to a lookup multi-select. This happens after payroll is done.
9. **Live status on 31 October:** applied 12, 16, 13, 17 (trimmed), 15, 18, 20 and 20b. Not applied: 19 (waits for the app deployment), 22 (optional). Proposed: 23, 24, 25, 26.

## Day plan

Nine prompts, 0 to 8, take payroll from today's state to a working monthly run, on-screen payslips and a template-driven PDF download for DTS PVT LTD. You will run them in Claude Code on a different account, so each prompt is self-contained: Prompt 0 saves a build brief into the repo and every later prompt starts by reading it. Claude Code writes the files and tests; you paste each SQL file into the Supabase SQL Editor yourself.

| Step | What it builds | You do | Claude Code, approx. |
| --- | --- | --- | --- |
| 0 | The build brief, saved in the repo | Paste it, nothing else | 5 min |
| 1 | Database part 1: Monthly Payroll registered after Documents, payroll functions rewritten | Run files 12 and 13, then the verify files | 60 min |
| 2 | Database part 2: EXPORT privilege, PAYROLL\_ADMIN grants (organization admins reach MFIN screens through MFIN\_ADMIN; see Corrections), role-screen lockdown, seed | Run 16, 17, optionally 22, then 15; sync holders | 40 min |
| 3 | Database part 3: payroll templates on the invoice template table | Paste three function definitions when asked; run 18 and 19 | 45 min |
| 4 | Database part 4: payslip download, template list, register export | Run 20 and 20b | 40 min |
| 5 | Monthly Payroll screen | Open it and generate a run | 60 min |
| 6 | My Payslips in your prototype's look, template picker, payslip PDF | Download a payslip | 75 min |
| 7 | Tests, audit, runbook | Run the audit, tick the acceptance script | 45 min |
| 8 | Role hierarchy, optional and last | Run 21 | 60 min or more |

Steps 0 to 7 are the day. Step 8 is independent of payroll and can wait.

### Rules every prompt carries

These already sit in the repo's `CLAUDE.md` and `docs/wfo-specs/WFO-RULES.md`, which Claude Code loads itself, and again in the brief. The prompts repeat only the ones that bite here.

- The Claude Code account you build with cannot see this document or your Project. Everything it needs is in the prompt text or in `docs/payroll/PAYROLL-BUILD-BRIEF.md`.
- Claude Code never runs SQL against the live project. New SQL is written as `supabase/ats-adoption/NN_name_PROPOSED.sql` with a rollback in `rollbacks/`, and you paste it into the SQL Editor.
- When it needs a live definition it cannot find in `supabase/ats-adoption/live-snapshots`, it asks you for one exact read-only query; you run it and paste the result back.
- SQL tests run on a local database only. With none available, Claude Code writes the tests, says they were not run, and carries on.
- Every function is SECURITY DEFINER with a fixed `search_path`, executable by `authenticated` only, and rechecks the caller's organization, the password-change guard and the interface privilege inside.
- No edits to applied migrations, no new npm dependencies, no mock data. Role and grant changes go in review files that you run.
- Work on branch `payroll-prototype`. Run `git pull --rebase` before every push and never touch `dtsOne-mfin-wfo-Sep25`.
- After you say 'applied', Claude Code adds the identical timestamped copy to `supabase/migrations/` and its rollback to `supabase/rollbacks/`.
- After each prompt Claude Code stops and reports: files changed, test counts, and the exact SQL for you to run.

### How each step runs

1. Paste the prompt into Claude Code.
2. When it reports, run the SQL it names, then its verify file, and tick the checklist under Database design.
3. Tell Claude Code 'applied' and move to the next prompt.

## Scope: what works at the end of the day

By tonight a payroll admin generates October 2026 payroll for DTS PVT LTD (org 181), edits lines, a different person approves and publishes, each employee sees their payslip on screen in your prototype's layout, and anyone entitled downloads a PDF using a payroll template they pick.

| Area | Working at day end |
| --- | --- |
| Generate | One run per org per month, built from employee compensation rows plus deduction config. Employees with no compensation are skipped and counted. |
| Review | Edit amounts, add or remove manual lines on a draft payslip. Totals recompute in the database. |
| Approve | Per payslip and Approve All. The approver must differ from whoever generated the run, ORG\_ADMIN included. |
| Publish | Per payslip and Publish All. Freezes a snapshot and locks the lines. |
| Employee | My Payslips: month list, net-versus-deductions donut, Earnings and Deductions, year-to-date cards, Download PDF with a template picker (logged). Each person, HR included, sees only their own. |
| Finance | Export the payroll register as CSV (new EXPORT privilege). |
| Templates | Payroll templates are rows in the invoice template table, told apart by a type. DTS PVT LTD has one preset payslip template. |
| Access | Payroll roles: PAYROLL\_ADMIN, plus MFIN\_ADMIN, which every organization admin receives automatically (file 24). Nobody else, HR included, has any payroll screen. |

**India and US.** India is live for org 181: TDS is a flat 18% of gross (your instruction, not a slab computation) and Professional Tax prints as 0.00 until the Telangana slab is supplied. The US uses the same engine and screens, driven by `wfo_payroll_component_config` and a US-variant template. DTS LLC (org 178) has no payroll config seeded because no US rates were given. The US PDF variant (EIN, $, MM/DD/YYYY) is built and tested with a fixture.

**Left out today:** IMPORT of compensation, bank advice and statutory return files, the Statutory Liabilities and Payroll Setup screens, a template editor screen (templates are changed by SQL, the runbook shows how), attendance-linked LOP (LOP shows 0), emailing payslips, a US seed, and the role hierarchy (Prompt 8, optional).

**Decisions already made, so Claude Code does not re-ask:**

- The wellbeing subsidy is an ordinary earning line inside gross: type `allowance`, label Wellbeing Subsidy, listed after Basic, House Rent and the allowances. Gross = all earning lines. Net = gross - employee-borne deductions. No new payslip columns.
- Earnings come from each employee's compensation rows. Deductions come from config. Line `source` is `auto` or `manual`, because the live CHECK rejects `config`.
- One payroll role, `PAYROLL_ADMIN`, with CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD and EXPORT. `MFIN_ADMIN`, the MFIN application's default administrator role that the platform gives to every organization admin, gets the same eight (file 24, proposed). The `ORG_ADMIN` role row carries no MFIN screens; organization admins reach them through `MFIN_ADMIN` (see Corrections). No other role gets any payroll privilege. `DTS_CORE_ADMIN` is the root (system administrator) and has no MFIN mapping, so it gets none.
- Only ORG\_ADMIN and the root assign roles or edit role grants. HR does not. Any other role that can see those four screens is a bug; the audit lists the ones that can today.
- The Payroll module sits after Documents in the MFIN menu (display order 65; Documents is 60, Administration 70).
- HR staff hold no payroll or MFIN role. They see their own profile and My Payslips and download their own payslips.
- Payroll templates live in `mfin.invoice_template` with a new `template_type` (INVOICE or PAYROLL). The downloader picks the template; the preset is the default. With no payroll template the PDF prints the organization name only.
- Run status uses the live values: `draft`, then `processing` once every payslip is approved, then `processed` once every payslip is published. `paid` is unused.
- First run is payroll month 2026-10-01. Only Udaya Dwibhasyam (EMP-000003) and Poorna Chodavarapu (EMP-000006) have compensation, so expect 2 payslips.
- The approve-by-someone-else rule is in the database, not in a role split. Testing approval needs two sign-ins, for example one PAYROLL\_ADMIN and one organization admin (MFIN\_ADMIN).

## Design: payroll run lifecycle and data flow

&#91;embedded content: payroll run lifecycle · 7 steps, 1 side branch\]

A payroll admin generates a draft run and edits its lines. A different person (another PAYROLL\_ADMIN or another organization admin) approves it, then publishes it; only then can the employee view the payslip and download the PDF, in the template they pick. The database function behind every step rechecks the privilege itself.

## Database design and checklist

Eleven proposed SQL files in all, each one transaction with a guarded preflight, a rollback and a read-only verify. You paste each into the Supabase SQL Editor yourself; Claude Code never touches production. Files 12 to 15 already exist on the branch from earlier work (12, 13 and 15 are rewritten or adjusted, 14 is retired); 16 onward are new. Run order: 12, 13, 16, 17, 22 (optional), 15, 18, 19, 20, 20b, then 21 (optional).

| File | What it does | Prompt |
| --- | --- | --- |
| `12_` interface registration | Registers `MFIN_MONTHLY_PAYROLL` under MFIN / module `MFIN_PAYROLL` and moves the module to display order 65, after Documents (60) and before Administration (70). Rewrite of the unapplied file. | 1 |
| `13_` payroll functions | 12 granted functions and one internal helper. Rewrite: the drafted version fails on its advisory lock, writes a `source` value the live CHECK rejects and reads the wrong compensation types. No new payslip columns. | 1 |
| `14_` old grants | Retired. A header comment saying so; never run. | 2 |
| `15_` seed (adjusted) | 6 component rows and 7 compensation rows for org 181; ledger row `20261030150000`. Comments and VERIFY numbers updated for the subsidy-as-earning rule. | 2 |
| `16_` EXPORT privilege | Adds `EXPORT` to `admin.privilege`. | 2 |
| `17_` payroll roles (review file) | Creates `PAYROLL_ADMIN` and grants it the eight payroll privileges. Applied in this trimmed form: the original text also named `ORG_ADMIN`, which the database refused. `24_` (proposed) gives the same eight to `MFIN_ADMIN`. | 2 |
| `22_` role-screen lockdown (review file, optional) | Switches off access to the four role-assignment screens for every role except `DTS_CORE_ADMIN` and `ORG_ADMIN`. | 2 |
| `18_` template type | Adds `template_type` to `mfin.invoice_template`, relaxes the layout check, makes the default index type-aware and patches the three invoice readers so invoices never pick a payroll template. | 3 |
| `19_` payroll preset | One PAYROLL template (DTS Payslip, India) for org 181. | 3 |
| `20_` payslip download | Download log, `fn_payslip_templates`, `fn_payslip_document`, `fn_payroll_register`. The cascade patch is a separate file, 20b. | 4 |
| `21_` hierarchy | Optional parent chain for the roles. | 8 |

### Tables and columns

- [ ] No new columns on `wfo.wfo_payslip` or `wfo.wfo_payslip_earning`: the subsidy is a plain earning line
- [ ] `mfin.invoice_template.template_type text not null default 'INVOICE'`, check in (`INVOICE`, `PAYROLL`); every existing row stays INVOICE (18)
- [ ] The `layout_code` check becomes: INVOICE rows use `CLASSIC`, PAYROLL rows use `PAYSLIP` (18)
- [ ] Index `ux_invoice_template_default` becomes unique on (`legal_entity_id`, `template_type`) where `is_default` and `status = 'ACTIVE'` (18)
- [ ] The three invoice readers, `fn_mfin_build_ar_invoice_render_model`, `fn_mfin_save_recurring_invoice_schedule` and `fn_mfin_rip_generate`, pick INVOICE templates only; each patched behind an md5 drift guard (18)
- [ ] Preset PAYROLL row for org 181: `template_code` `PAYSLIP_IN`, issuer name, address and footer in the template columns, registration (CIN) and variant `IN` in `field_options` (19)
- [ ] `wfo.wfo_payroll_download_log`: `log_id`, `organization_id`, `kind` (`payslip_pdf` or `register_csv`), `payslip_id`, `run_id`, `template_id`, `actor_auth_user_id`, `created_at` (20)
- [ ] The log table has an `organization_id` foreign key, RLS on, no direct grants to `authenticated`, and an entry in `admin.fn_delete_organization_cascade` behind an md5 drift guard (20b)

### Functions (all `SECURITY DEFINER`, fixed `search_path`, execute for `authenticated` only)

Every function first checks an active session, `fn_session_must_change_password()`, the caller's organization and the privilege below on `MFIN_MONTHLY_PAYROLL`, except the employee path of the three download functions, which uses `WFO_MY_PAYSLIPS`.

| Function | Privilege | Does |
| --- | --- | --- |
| `fn_wfo_generate_payroll_run(bigint, date)` | CREATE | Builds the run and a draft payslip per employee with compensation; advisory lock fixed to the single-bigint form |
| `fn_wfo_cancel_payroll_run(uuid)` | DELETE | Cancels a run where every payslip is still draft and removes those payslips |
| `fn_wfo_payroll_runs(bigint)` | READ | Run list with counts and totals |
| `fn_wfo_payroll_run_detail(uuid)` | READ | Run plus its payslips with employee name and number |
| `fn_wfo_payslip_detail(uuid)` | READ | One payslip with earning and deduction lines |
| `fn_wfo_set_payslip_line(text, uuid, numeric)` | UPDATE | Changes a line amount on a draft payslip, then recalculates |
| `fn_wfo_add_payslip_line(uuid, text, text, text, numeric)` | UPDATE | Adds a manual line to a draft payslip |
| `fn_wfo_remove_payslip_line(text, uuid)` | UPDATE | Removes a manual line only |
| `fn_wfo_approve_payslip(uuid)` | APPROVE | Draft to approved; refuses when the caller generated the run |
| `fn_wfo_publish_payslip(uuid)` | PUBLISH | Approved to published; writes the snapshot |
| `fn_wfo_approve_payroll_run(uuid)` | APPROVE | Approves every draft payslip; run becomes `processing` |
| `fn_wfo_publish_payroll_run(uuid)` | PUBLISH | Publishes every approved payslip; run becomes `processed` |
| `fn_payslip_templates(uuid)` | READ or DOWNLOAD | The active PAYROLL templates of the payslip's organization, default first |
| `fn_payslip_document(uuid, boolean, uuid)` | READ to view, DOWNLOAD to download | Returns the frozen payslip, the chosen template (the default when none is given) and year-to-date totals; logs a row only when called with the download flag |
| `fn_payroll_register(uuid)` | EXPORT | Returns register rows for CSV and logs the export |

Internal helpers, granted to no one: `wfo.fn_payslip_recalc(uuid)` sets gross, deductions and net; `wfo.fn_payslip_access(uuid, boolean)` decides whether a caller reaches a payslip as its owner (My Payslips) or as a payroll user.

### Rules the functions enforce

- [ ] Gross = the sum of all earning lines. Net = gross - employee-borne deductions. Employer-borne deductions print but never reduce net.
- [ ] Lines are editable only while the payslip is `draft`; `check_payslip_lock` already blocks published payslips.
- [ ] The approver differs from `run_by_auth_user_id`, for PAYROLL\_ADMIN and organization admins alike. Rejection is out of scope today.
- [ ] The snapshot carries employee, period, paid and LOP days, every line, totals, remarks and who published when. The header (company name, address, registration, logo, footer) is not frozen: it comes from the template picked at download, the way an invoice does.
- [ ] Only an active PAYROLL template of the payslip's own organization can be used; any other id is refused.
- [ ] Role, grant and `role_interface_privilege` changes appear only in review files you run.

### Roles and grants (file 17)

| Role | `MFIN_MONTHLY_PAYROLL` privileges |
| --- | --- |
| `PAYROLL_ADMIN` (new) | CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD, EXPORT |
| `MFIN_ADMIN` | The same eight (file 24, proposed). The platform assigns this role to every organization admin |
| `ORG_ADMIN` | No grant on the role row itself; organization admins hold every MFIN screen through `MFIN_ADMIN`, which gets the same eight (file 24, proposed) |
| `DTS_CORE_ADMIN` | None: it is the root and has no MFIN mapping |
| `FINAD`, `WFO_ADMIN`, `HRADMIN`, `HRMANAGER`, `EMPLOYEE`, every other role | None |

`PAYROLL_ADMIN` and `MFIN_ADMIN` get explicit rows rather than FULL\_ACCESS, because FULL\_ACCESS never implies PUBLISH, DOWNLOAD or EXPORT, and the live privilege check has no administrator bypass. The employee side stays as live: `EMPLOYEE` has READ and DOWNLOAD on `WFO_MY_PAYSLIPS`, which is how an HR person downloads their own payslip. `MFIN_ADMIN` already belongs to the MFIN application; `PAYROLL_ADMIN` got its mapping in file 17 (`HRADMIN` has none today, which is why it cannot be assigned). `ORG_ADMIN` belongs to Administration and gets payroll only through `MFIN_ADMIN`.

### Who may assign roles (file 22)

Roles are assigned and grants edited on four screens: `USER_ROLES`, `ACCESS_ASSIGNMENTS`, `ACCESS_USER_ASSIGNMENTS` and `ACCESS_ROLE_PERMISSIONS`. Checked live on 30 October: `HRADMIN` holds none of them, which is right. But four legacy roles do hold them: `ADMIN` (one person, in org 2, who also holds `PLATFORM_ADMINISTRATOR`), `CREATE001` (two people) and `ROLL001` (one person), the last two in org 180 (Amazon), where they are also ordinary employees, and `READ01` (nobody). None of them is an `ORG_ADMIN` or `DTS_CORE_ADMIN`. By your rule those are bugs. File 22 is the fix: a review file that switches those rows off for every role except `DTS_CORE_ADMIN` and `ORG_ADMIN`, with a before and after listing and a rollback. Read it before running, and check who the `ADMIN` holder in org 2 is first, because that may be a platform operator login.

### Seed (file 15, adjusted)

- [ ] Org 181 has 6 component rows and 7 compensation rows after it runs
- [ ] Recomputed pay: Udaya gross 18,000 (Basic 5,000, House Rent 2,000, Transport 6,000, Wellbeing Subsidy 5,000), TDS 3,240, net 14,760. Poorna gross 10,000, TDS 1,800, net 8,200.

### One check query for the whole database

Run it after Prompt 4. Expected row: `1, 12, 3, 1, 1, 6, 7, 1, 1`.

```sql
select
  (select count(*) from admin.application_interface where interface_code = 'MFIN_MONTHLY_PAYROLL' and status) as interface_rows,
  (select count(*) from pg_proc where pronamespace = 'wfo'::regnamespace and proname in (
    'fn_wfo_generate_payroll_run','fn_wfo_cancel_payroll_run','fn_wfo_payroll_runs','fn_wfo_payroll_run_detail',
    'fn_wfo_payslip_detail','fn_wfo_set_payslip_line','fn_wfo_add_payslip_line','fn_wfo_remove_payslip_line',
    'fn_wfo_approve_payslip','fn_wfo_publish_payslip','fn_wfo_approve_payroll_run','fn_wfo_publish_payroll_run')) as payroll_fns,
  (select count(*) from pg_proc where pronamespace = 'wfo'::regnamespace
     and proname in ('fn_payslip_document','fn_payslip_templates','fn_payroll_register')) as download_fns,
  (select count(*) from admin.privilege where privilege_code = 'EXPORT' and status) as export_priv,
  (select count(*) from admin.role where role_code = 'PAYROLL_ADMIN' and status) as roles,
  (select count(*) from wfo.wfo_payroll_component_config where organization_id = 181) as components,
  (select count(*) from wfo.wfo_employee_compensation where organization_id = 181) as compensation,
  (select count(*) from information_schema.columns where table_schema = 'mfin'
     and table_name = 'invoice_template' and column_name = 'template_type') as template_type_col,
  (select count(*) from mfin.invoice_template where organization_id = 181
     and template_type = 'PAYROLL' and is_default and status = 'ACTIVE') as payroll_templates;
```

Also confirm nobody outside `authenticated` can execute: the same functions with `has_function_privilege('anon', oid, 'execute')` must all return false.

## Front-end design

The Monthly Payroll screens keep the prototype's look and layout. They live in `src/features/mfin/screens` and `pages`, the service is `src/features/wfo/services/wfo-payroll.service.ts`, and the new payslip module goes in `src/features/wfo/payslip/` (the MFIN screen already imports from wfo). What changes is the data layer: the service stops reading tables and calls the RPCs above, the disabled buttons come alive, and the payslip gets an on-screen view, a template picker and a PDF.

| Piece | Change |
| --- | --- |
| `wfo-payroll.service.ts` | Replace direct table reads and the three stage-2 calls with the RPCs. Keep exported names where possible. Throw on error so a failed read never looks empty. |
| `MonthlyPayrollScreen.tsx` | Drop the Legal Entity filter. Month picker, Generate, Approve All, Publish All, Cancel run and Export all work. |
| `PayslipDetailDrawer.tsx` | Editable amounts, Add line, Remove (manual lines only). Read-only once approved. View payslip and Download PDF once published. |
| `MyPayslipsPage.tsx` | Rewritten to your prototype's layout on real data: month list, donut, Earnings and Deductions, year-to-date cards, Download PDF. |
| `mfin-invoice-render.ts` | `listInvoiceTemplates` returns INVOICE templates only (Prompt 3). Nothing else in the invoice code changes. |
| New `src/features/wfo/payslip/` | Document model, on-screen view, template dialog, PDF document, renderer, amount in words, money helpers, font assets. |

### Monthly Payroll

- Header: title, month picker, Generate. Below it a summary strip: Employees, Gross, Deductions, Net, and a status chip (Draft, Processing, Processed).
- Table: Employee, No., Gross, Deductions, Net, Status. A row opens the drawer.
- Toolbar: Approve All, Publish All, Export CSV, Cancel run. Approve All and Publish All open a confirm dialog that shows the payslip count and the net total.
- After Generate, a notice reads '2 payslips generated, 9 employees skipped (no compensation)'. The function stores that sentence in the run's `notes`.
- States: loading, an error with Retry, and an empty month with a Generate prompt. An error is never drawn as empty.
- Reset and ignore stale responses when the organization switches, as the WFO rules require.

| Control | Needs | Enabled when |
| --- | --- | --- |
| Generate | CREATE | No non-cancelled run exists for the month |
| Edit, Add line, Remove | UPDATE | Payslip is draft |
| Approve All | APPROVE | A draft payslip exists and you did not generate the run |
| Publish All | PUBLISH | An approved payslip exists |
| Cancel run | DELETE | Every payslip is draft |
| Export CSV | EXPORT | The run has payslips |
| Download PDF (row) | DOWNLOAD | Payslip is published; opens the template dialog |

Buttons hide or disable by `hasPrivilege`, but that is convenience only. The functions enforce every rule.

### My Payslips: on-screen, your prototype's look

Built from the 'My payslips' screenshot you shared, on real data. If Claude Code can see that screenshot (attach it to the Prompt 6 session) it matches it; this description is the fallback.

- Month list: one row per published payslip, newest first, with month and net pay, and a year filter. The selected month is highlighted.
- Detail header: month and year, employee name and number, a Published chip (the only green), pay period and the Download PDF button.
- Donut: net pay against total deductions as shares of gross, net in the centre, a legend with both amounts.
- Two columns, Earnings and Deductions, one row per line (label, amount) with a total at the foot of each. The wellbeing subsidy is one of the Earnings rows.
- Three year-to-date cards: Gross, Deductions (TDS shown beneath) and Net, for the fiscal year up to and including this payslip. India's fiscal year runs April to March; a US organization uses the calendar year. Published payslips only.
- Money: INR in Indian grouping (1,23,456.00 with the rupee sign). The cards and the donut centre may use the compact form from one lakh up (1.23L); line items always show in full.
- No 'Request an older payslip' control. Nothing is invented: loading, an error with Retry, and an empty state ('No published payslips yet').
- Narrow screens stack. Colours use the WFO tokens (midnight navy and cobalt, green only for success).
- The on-screen view and the PDF read the same document, so they cannot disagree.

### Download dialog and templates

- Download PDF opens a small dialog: a Template select listing the organization's PAYROLL templates (default preselected) and a Download button.
- With one template the select still shows, so the choice is visible. With no PAYROLL template there is no select and the PDF prints the organization name only.
- The same dialog opens from My Payslips, the drawer and the table row action. Every download is logged with the template used.
- Payroll templates are rows in the invoice template table. The runbook (Prompt 7) has the snippet to add or change one.

### Payslip PDF (download)

A4 portrait, built from your sample payslip, with the header coming from the chosen template.

| Element | Source |
| --- | --- |
| Blue corner triangle, top right | Drawn with SVG |
| Company name, centred, bold caps | Template `issuer_display_name` |
| Address lines and registration (CIN or EIN), grey | Template `issuer_address_lines`; `field_options` registration label and value |
| Blue rule under the header | Drawn |
| Title row: Payslip for the Month of {Month, YYYY} | `period` |
| Employee Pay Summary: name, employee ID, Paid Days, LOP Days | `employee`, `paid_days`, `lop_days` |
| Earnings and Deductions side by side (Wellbeing Subsidy is an Earnings row), then the Gross Earnings and Total Deductions row | Snapshot lines |
| NETPAY block (Gross Earnings, Total Deductions, Net Pay), then the Total Net Payable row with the amount in words | `totals` |
| Footnote: Total Net Payable = Gross Earnings - Total Deductions | Generated |
| Remarks, then the footer line | `remarks`, template `footer_text` |
| Chevron logo bottom left, blue rule | Template `logo_path` image, else drawn chevrons |

The sample prints the Earnings and Deductions header in dark text on blue; the build uses white. Employee ID sits in the empty left cell of the second summary row.

### India and US variants

|  | India (`IN`) | US |
| --- | --- | --- |
| Registration line | CIN | EIN |
| Title | Payslip for the Month of August, 2026 | Earnings Statement, pay period MM/DD/YYYY to MM/DD/YYYY |
| Money | Rupee sign with lakh grouping (1,00,000.00) | $ with thousands grouping |
| Amount in words row | Yes, Indian numbering, ends 'Only' | No |
| Paid and LOP days | Shown | Hidden |

The variant comes from the template's `field_options.variant`, so a US org needs a US template row and config rows but no code.

### Assets you provide

- [ ] Noto Sans Regular and Bold `.ttf` files, saved in `src/features/wfo/payslip/assets/`. The standard PDF fonts cannot print the rupee sign. If missing, Claude Code asks you and falls back to 'Rs.'.
- [ ] The company logo, set as the template's `logo_path` (the same storage the invoice templates use). Until it is set, the PDF draws the chevrons itself.
- [ ] Optional: your 'My payslips' prototype screenshot attached to the Prompt 6 session, and a US sample payslip.

## Prompt 0: save the build brief

Do this first, in a fresh Claude Code session on the other account, in the repo. About 5 minutes. It writes one document into the repo so that every later session starts from the same facts, decisions and numbers. Nothing else happens in this prompt.

```text
You are starting a multi-session build in the Druthion One repo. This first task only saves a build brief and then stops.

1. git status must be clean. git checkout payroll-prototype (the owner's work branch for this build); git pull --rebase.
2. Create docs/payroll/PAYROLL-BUILD-BRIEF.md containing exactly the text between BEGIN BRIEF and END BRIEF below, verbatim. Do not summarise, reformat or correct it. If you think something in it is wrong, say so in your report instead of editing it.
3. Add one row to the documentation table in CLAUDE.md: docs/payroll/PAYROLL-BUILD-BRIEF.md | The payroll build: goal, rules, live facts, decisions, numbers, roles, file plan, template and payslip specs.
4. Commit with a clear message, git pull --rebase, git push origin payroll-prototype. Report the commit SHA and git show --name-status. Write no code and no SQL in this task. STOP.

BEGIN BRIEF
# Payroll build brief

Written 30 October 2026 by the owner's planning session. This file is the shared memory for a multi-session build. Each prompt names the sections to read. If code or a live fact contradicts this brief, stop and report it; do not guess.

## 1. Goal

For organization 181 (DTS PVT LTD, currency INR) a payroll admin generates the October 2026 run, edits lines, a different person approves and publishes it, each employee sees their payslip on screen (My Payslips) and downloads a PDF in a payroll template they pick, and finance exports a CSV register. HR staff have no payroll access except their own payslips.

## 2. Rules for every session

- Work on branch payroll-prototype. This is the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md for this build only. Never commit, push or merge to dtsOne-mfin-wfo-Sep25. git pull --rebase before every push; Lovable may also commit.
- The production Supabase project is <PROD_PROJECT_REF_REDACTED>. Never run SQL against it, never run supabase db push, migration up or db reset --linked, never use the service-role key. When you need a live definition that is not in supabase/ats-adoption/live-snapshots, ask the owner for one exact read-only query and wait for the pasted result.
- New SQL is written as supabase/ats-adoption/NN_name_PROPOSED.sql with a rollback in supabase/ats-adoption/rollbacks/ and a read-only NN_name_VERIFY.sql. Each file is one transaction; has a guarded preflight that raises a named error on drift; has a postcheck; ends with notify pgrst, 'reload schema'; and inserts its own supabase_migrations.schema_migrations row. The owner pastes files into the Supabase SQL Editor one at a time. After the owner says 'applied', add the identical timestamped copy to supabase/migrations/ and its rollback to supabase/rollbacks/.
- Changes to roles, grants or admin.role_interface_privilege live only in files named *_REVIEW.sql, which the owner reads and runs.
- SQL behaviour tests run only against a local database. If none exists, write the tests, say plainly that they were not executed, and carry on.
- Every function: SECURITY DEFINER, fixed search_path, revoke from PUBLIC and anon, grant execute to authenticated only, and recheck inside it the active session, admin.fn_session_must_change_password(), admin.fn_caller_organization_id() and the interface privilege through admin.fn_has_interface_privilege_in_org(org, codes, privilege). Errors use errcode 28000, 42501, 23514, 23505 or P0002.
- Never edit an applied migration (20261002022033, 20261002024139, 20261002024330, 20261002175954 or anything older). Correct by a new file.
- Frontend: reuse the WFO shell, component registry, route guards, latest-request guard, error helpers and design tokens (midnight navy and cobalt; green only for success). No new npm dependencies without asking (@react-pdf/renderer 4.9.0 is installed). component_key stays a frozen allowlist lookup; no dynamic import driven by data. Every organization-scoped load resets on organization switch and ignores stale responses. An error is never drawn as an empty result. No mock data. Do not modify previewAuthStorage.ts. Keep existing comments.
- Hidden UI is not security: the database function enforces every rule.
- Finish every task with npm run build, npm test and npm run lint compared with the baseline you recorded first (known baseline: one lint issue in previewAuthStorage.ts; the MFIN customer-create-path test is intermittent). Then commit, git pull --rebase, git push origin payroll-prototype, and report the commit SHA, git show --name-status, test counts, the SQL files waiting for the owner, and anything deferred. Then STOP and wait for the owner.

## 3. Live facts (read-only checks on 30 October 2026)

- Organizations: 178 is DTS LLC (USD, no payroll data); 181 is DTS PVT LTD (INR, code DTSPVTLTD). Org 181's mfin legal entity id is 637b7c29-c58e-4e46-b433-46f1be77ba14.
- Payroll tables are in schema wfo: wfo_payroll_run (status check: draft, processing, processed, paid, cancelled); wfo_payslip (status check: draft, approved, published; has snapshot_json, gross_pay, total_deductions, net_pay, *_inr columns, run_id); wfo_payslip_earning (earning_type check: basic, hra, allowance, bonus, other; source check: auto, manual); wfo_payslip_deduction (deduction_type check: pf_employee, pf_employer, pt, tds, advance, loan, other; borne_by employee or employer; source auto or manual); wfo_payroll_component_config (calculation_method: fixed, percentage_of_basic, percentage_of_gross, slab, manual; borne_by also allows both); wfo_employee_compensation (compensation_type is free text; amount >= 0).
- The only payslip functions live today are wfo.fn_my_payslips, wfo.fn_my_payslip_detail and wfo.check_payslip_lock.
- Interface WFO_MY_PAYSLIPS is live (route /wfo/payslips, component key wfo.payslips.my). EMPLOYEE holds READ and DOWNLOAD on it; WFO_ADMIN holds FULL_ACCESS. Interface MFIN_MONTHLY_PAYROLL is NOT live and no role holds anything on it.
- MFIN menu modules by display order: Dashboard 10, Money In 20, Money Out 30, Accounting 40, Reporting 50, Documents 60 (module id 7), Administration 70, Payroll = MFIN_PAYROLL (module id 26) at 99 today. Payroll must sit after Documents: set it to 65.
- Privileges today: APPROVE, CREATE, DELETE, DOWNLOAD, FULL_ACCESS, IMPORT, PUBLISH, READ, UPDATE. EXPORT does not exist yet.
- admin.fn_has_interface_privilege_in_org reads admin.fn_effective_interface_privileges(auth.uid(), org). There is no administrator bypass, so every grant must be an explicit row.
- ORG_ADMIN (9 people in 8 organizations; admin.user_role has one row per interface, so row counts overstate people) has active role_application rows for ROOT, MFIN, WFO and DRUTHI, and no grant of its own on MFIN_MI_INVOICE (checked). MFIN_ADMIN holds FULL_ACCESS on MFIN screens such as MFIN_MI_INVOICE. HRADMIN has no active role_application, so it cannot be assigned; HRMANAGER and EMPLOYEE are mapped to WFO. DTS_CORE_ADMIN (7 people, one per organization) has a ROOT mapping only and is the system administrator.
- Role assignment and role grants happen on four screens: USER_ROLES, ACCESS_ASSIGNMENTS, ACCESS_USER_ASSIGNMENTS, ACCESS_ROLE_PERMISSIONS. Roles holding privileges on them today: DTS_CORE_ADMIN, ORG_ADMIN, and the legacy roles ADMIN (one person, in org 2 Druthion Platform Operations, who also holds PLATFORM_ADMINISTRATOR), CREATE001 (two people) and ROLL001 (one person), the last two in org 180 Amazon, and READ01 (nobody). None of those people is an ORG_ADMIN or DTS_CORE_ADMIN. HRADMIN holds none.
- mfin.invoice_template columns: id uuid primary key, organization_id, legal_entity_id (not null, foreign key to mfin.legal_entity), template_code, template_name, layout_code (default CLASSIC, check = 'CLASSIC'), issuer_display_name, issuer_address_lines text[] (check: at most 6), logo_path, footer_text, field_options jsonb (check: an object), is_default, status (ACTIVE or ARCHIVED), created_at, created_by, updated_at, updated_by. UNIQUE (organization_id, legal_entity_id, template_code). Partial unique index ux_invoice_template_default on (legal_entity_id) where is_default and status = 'ACTIVE'. RLS policies: mfin_active_organization_only (all commands, by admin.fn_caller_organization_id()), mfin_invoice_template_select (needs READ on MFIN_MI_INVOICE through mfin.fn_mfin_privileged_orgs) and must_change_password_guard. There is no template_type column. Each legal entity that has a template has one default CLASSIC row; org 181's is id 02a60aa9-ad62-4037-a562-02378a46340d with issuer 'DTS PVT LTD'. It is an invoice header: leave it alone.
- Functions that read mfin.invoice_template: mfin.fn_mfin_build_ar_invoice_render_model(p_invoice_id uuid, p_template_id uuid, p_options jsonb), mfin.fn_mfin_save_recurring_invoice_schedule(p_payload jsonb) and mfin.fn_mfin_rip_generate(p_as_of date, p_org bigint, p_schedule uuid). Frontend: src/features/mfin/services/mfin-invoice-render.ts (listInvoiceTemplates, resolveLogoDataUrl) and src/features/mfin/invoice/ (InvoiceDocument.tsx, render-pdf.ts, invoice-view.ts, InvoiceExportPanel.tsx).

## 4. Decisions (do not re-ask)

1. The wellbeing subsidy is an ordinary earning line inside gross: earning_type allowance, label 'Wellbeing Subsidy'. There are no outside-gross or other-payments columns. Gross = sum of all earning lines. Net = gross minus employee-borne deductions. Employer-borne deductions print but never reduce net.
2. Earnings come from the employee's compensation rows effective in the month; deductions come from wfo_payroll_component_config. Lines written by the generator have source 'auto'; edited or added lines have source 'manual'. Never 'config'.
3. TDS is a flat 18 percent of gross (the owner's instruction, not a slab computation). Professional Tax is a slab with no rates supplied yet and prints 0.00.
4. Run status: draft; processing once every payslip is approved; processed once every payslip is published. 'paid' is unused. One non-cancelled run per organization per month. The approver must differ from the person who generated the run (wfo_payroll_run.run_by_auth_user_id), for every role including ORG_ADMIN.
5. The first run is payroll month 2026-10-01 for org 181.
6. Employee names: Udaya Dwibhasyam (EMP-000003) and Poorna Chodavarapu (EMP-000006). Use exactly these spellings.
7. The payslip header (company name, address, registration, logo, footer) comes from the template picked at download. The published snapshot does not freeze it. With no PAYROLL template the PDF prints the organization name only.
8. LOP days are 0 (no attendance link yet). Paid days = days in the pay period.
9. Year to date on a payslip: the fiscal year up to and including that payslip's month, published payslips of the same employee only. INR payslips use the Indian fiscal year (1 April to 31 March); other currencies use the calendar year.

## 5. Roles and access

- PAYROLL_ADMIN (new role, name 'Payroll Admin'): CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD and EXPORT on MFIN_MONTHLY_PAYROLL, as explicit ALLOW rows and never FULL_ACCESS (FULL_ACCESS does not imply PUBLISH, DOWNLOAD or EXPORT). It needs an active role_application for application MFIN.
- MFIN_ADMIN (the MFIN default administrator role, assigned automatically to each organization admin): the same eight explicit rows (file 24, proposed). ORG_ADMIN cannot hold MFIN screens: the platform lets a role hold only screens of its own application.
- Nobody else gets any privilege on MFIN_MONTHLY_PAYROLL: not DTS_CORE_ADMIN, FINAD, OWNER, WFO_ADMIN, HRADMIN, HRMANAGER or EMPLOYEE. File 14 (old grants to MFIN_ADMIN, FINAD and HRADMIN) is retired and must never run.
- HR staff hold no payroll role and no MFIN role. They see their own profile and My Payslips. EMPLOYEE's READ and DOWNLOAD on WFO_MY_PAYSLIPS (live) lets them view and download their own payslips. Do not touch those grants.
- Only DTS_CORE_ADMIN and ORG_ADMIN may hold the four role-assignment screens. Any other role holding them is a bug. HR never assigns roles.
- Do not change the privilege check function and do not add any hard-coded menu entry or tab.
- New grant rows reach existing holders only after admin.fn_sync_role_holders(role_id) has run for the role. It needs an authenticated administrator session: find how the app calls it and tell the owner the exact steps.

## 6. Seed data and expected numbers (org 181, payroll month 2026-10-01)

Compensation rows (7 in all): Udaya (employee id e0692de4-effe-4397-bbea-c5d3bfe9fe3a): basic 5,000; hra 2,000; transport_allowance 6,000; wellbeing_subsidy 5,000, all effective from 2026-08-01. Poorna (employee id 6d12dc05-7295-43fa-85e5-f20f5afa51e8): basic 5,000; hra 2,000; other_allowance 3,000, effective from 2026-04-01. Config rows (6): basic, hra, allowance (label Transport Allowance), other (label Other Allowances), pt (slab), tds (percentage_of_gross, 18, section TDS_192).

Expected results: Udaya gross 18,000.00, Professional Tax 0.00, TDS 3,240.00, deductions 3,240.00, net 14,760.00. Poorna gross 10,000.00, TDS 1,800.00, deductions 1,800.00, net 8,200.00. Run: 2 payslips, 9 employees skipped for no compensation, gross 28,000, deductions 5,040, net 22,960. Edit test: Udaya's transport 6,000 changed to 6,500 gives gross 18,500, TDS 3,330, net 15,170; changed back restores 18,000 / 3,240 / 14,760. Words: 14,760 is 'Fourteen Thousand Seven Hundred Sixty Only'; 8,200 is 'Eight Thousand Two Hundred Only'; 15,170 is 'Fifteen Thousand One Hundred Seventy Only'. Earning labels in order: Basic Salary, House Rent Allowances, Transport Allowance, Other Allowances, Wellbeing Subsidy, Bonus.

## 7. File plan (supabase/ats-adoption)

12 interface registration; 13 payroll functions; 14 retired (header comment only); 15 seed; 16 EXPORT privilege; 17 payroll roles (review); 18 template type on mfin.invoice_template; 19 payroll template preset for org 181; 20 payslip download functions and download log; 20b cascade patch; 21 role hierarchy (optional, review); 22 role-screen lockdown (review, optional). Run order: 12, 13, 16, 17, 22, 15, 18, 19, 20, 20b, then 21. Ledger versions already used: 12 is 20261020110000, 13 is 20261020120000, 15 is 20261030150000; give later files unique later versions in run order.

## 8. Payroll templates (same table as invoice templates)

- mfin.invoice_template gets template_type text not null default 'INVOICE' with a check in ('INVOICE','PAYROLL'). Existing rows become INVOICE. The layout_code check becomes: INVOICE rows use 'CLASSIC', PAYROLL rows use 'PAYSLIP'. The default index becomes unique on (legal_entity_id, template_type) where is_default and status = 'ACTIVE'.
- Invoice behaviour must not change. Every reader of the table that picks or validates a template must pick INVOICE templates only: the three functions in section 3 and listInvoiceTemplates in the frontend.
- Payroll users and employees cannot read the table directly (the select policy needs READ on MFIN_MI_INVOICE). They get templates only through the SECURITY DEFINER functions fn_payslip_templates and fn_payslip_document.
- Mapping for a PAYROLL template: issuer_display_name is the company name; issuer_address_lines the address lines; footer_text the footer; logo_path the logo (resolved on the client with the same helper invoices use); field_options.variant is 'IN' or 'US'; field_options.registrationLabel and registrationValue give the CIN or EIN line.
- Preset for org 181 (copied from the owner's sample payslip; the owner must confirm it): legal_entity_id 637b7c29-c58e-4e46-b433-46f1be77ba14; template_code 'PAYSLIP_IN'; template_name 'DTS Payslip (India)'; template_type 'PAYROLL'; layout_code 'PAYSLIP'; issuer_display_name 'DRUTHION TECHNOLOGY SERVICES PRIVATE LIMITED'; issuer_address_lines ['6-5-125 Type2 - 40, Road, SF colony, Vanastalipuram, Hayathnagar,', 'Hyderabad- 500070, Telangana']; footer_text 'This is a computer-generated pay slip. Signature is not required.'; field_options {"variant":"IN","registrationLabel":"CIN","registrationValue":"U62020TS2026PTC212337"}; logo_path null (the owner sets it later); is_default true; status 'ACTIVE'.
- No template editor screen is built in this task. Templates are added or changed by SQL; the runbook documents the snippet.

## 9. My Payslips on screen (follow the owner's prototype screenshot if one is attached to the session; this is the fallback)

- Month list: one row per published payslip, newest first, with month and net pay, and a year filter; the selected month is highlighted.
- Detail header: month and year, employee name and number, a Published chip (the only green), pay period, and a Download PDF button (shown only with DOWNLOAD on WFO_MY_PAYSLIPS).
- Donut: net pay against total deductions as shares of gross, net in the centre, a legend with both amounts. Reuse an existing chart component in src/components if one fits; otherwise a small SVG donut. No new dependency.
- Two columns, Earnings and Deductions, one row per line (label, amount) with a total at the foot of each.
- Three year-to-date cards: Gross, Deductions (TDS shown beneath) and Net, with the fiscal-year label and payslip count.
- Money: INR with Indian grouping (1,23,456.00 with the rupee sign). Cards and the donut centre may use the compact form from one lakh up (1.23L); line items always show in full. Other currencies use thousands grouping.
- No 'Request an older payslip' control. States: loading, an error with Retry, and an empty state 'No published payslips yet'. Narrow screens stack. The on-screen view and the PDF read the same document.

## 10. Payslip PDF (A4 portrait, from the owner's sample payslip)

Top to bottom: a blue corner triangle top right (SVG); company name centred in bold capitals; address lines and the registration line (CIN or EIN) in grey; a blue rule. A bordered table: a light-blue title row 'Payslip for the Month of <Month, YYYY>'; an 'Employee Pay Summary' row; employee name with Paid Days; employee ID with LOP Days; a dark-blue header row EARNINGS | AMOUNT | DEDUCTIONS | AMOUNT in white bold; earning and deduction lines side by side in equal-length pairs; a light-blue row Gross Earnings | Total Deductions; a NETPAY block (Gross Earnings, Total Deductions, Net Pay); a larger light-blue Total Net Payable row; a bold centred row 'Total Net Payable <amount> (<words>) '; a grey footnote 'Total Net Payable = Gross Earnings - Total Deductions'; Remarks (omit the row when empty); the footer line from the template; the logo at bottom left (chevrons drawn in SVG when there is no logo) and a blue rule across the foot. Rows never split across pages. INR uses the rupee sign and Indian grouping, with the amount in words in Indian numbering ending 'Only'. The US variant shows EIN, the title 'Earnings Statement' with the pay period as MM/DD/YYYY to MM/DD/YYYY, dollar amounts, and no days rows and no words row. Fonts: Noto Sans Regular and Bold from src/features/wfo/payslip/assets/, registered locally (no remote font URL); if absent, Helvetica and 'Rs.' in place of the rupee sign.
END BRIEF
```

### Done when

- [ ] `docs/payroll/PAYROLL-BUILD-BRIEF.md` exists on `payroll-prototype` and is pushed
- [ ] `CLAUDE.md` has a row pointing to it
- [ ] Claude Code reported anything in the brief it believes is wrong (you decide; it does not edit the brief)

## Prompt 1: baseline and the database files

Start a fresh Claude Code session in the repo and paste this. About 60 minutes, most of it Claude Code writing and testing SQL. Then you run two files.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task.

TASK 1: BASELINE, THEN REWRITE FILES 12 AND 13

Step 0. git status must be clean; git pull --rebase. Record the baseline: npm run build, npm test, npm run lint.

Step 1. Read: supabase/ats-adoption/11_, 12_, 13_ and 14_ files, docs/wfo/WFO-PAYROLL-VISIBILITY.md if present, src/features/wfo/services/wfo-payroll.service.ts, and the live snapshots in supabase/ats-adoption/live-snapshots for real column lists. The copies supabase/migrations/20261020110000_* and 20261020120000_* are unapplied; you will keep them byte-identical to the rewritten 12 and 13.

Step 2. Rewrite 12_payroll_stage1_interface_registration_PROPOSED.sql: register interface MFIN_MONTHLY_PAYROLL under application MFIN, module MFIN_PAYROLL (module_id 26). Keep the route /mfin/payroll/monthly, the component_key mfin.payroll.monthly and the existing name: the registry already maps that key to AdminMonthlyPayrollPage, and src/features/mfin/mfin-navigation-registration.test.ts reads the migration copy and asserts both strings, so run that test after rewriting. Remove from the file anything already live (WFO_MY_PAYSLIPS) and the Statutory Liabilities row, since that screen does not exist yet. Set the module display_order to 65 so Payroll sits after Documents (60) and before Administration (70); the preflight must confirm Documents is still 60 and no other module sits between 60 and 70. Preflight also: module exists, no row with that interface code yet. Named error PAYROLL_STAGE1_DRIFT. Ledger version 20261020110000. Add the rollback (which also restores display_order 99) and a VERIFY that prints the MFIN modules in menu order.

Step 3. Rewrite 13_payroll_stage2_functions_PROPOSED.sql (ledger 20261020120000). It must fix these defects in the drafted version: (a) pg_advisory_xact_lock(bigint, bigint) does not exist; use the single-bigint form with hashtextextended('payroll_run:' || org || ':' || month, 0). (b) wfo_payslip_earning.source and wfo_payslip_deduction.source allow only 'auto' and 'manual'; the draft writes 'config'. (c) The draft reads only compensation_type 'basic_salary'; live data uses 'basic', 'hra', 'transport_allowance', 'other_allowance', 'wellbeing_subsidy'. (d) approve does not stop self-approval. (e) the snapshot must carry the whole payslip. There are NO new columns on any table in this file: the wellbeing subsidy is an ordinary earning line (brief section 4). Compile everything on a local database and fix every type error it shows.

Part A, internal wfo.fn_payslip_recalc(p_payslip_id uuid), no grant to anyone. First refresh every deduction line whose source is 'auto' and whose calculation_method is percentage_of_gross or percentage_of_basic: amount = round(base * percentage / 100, 2), where base is the sum of all the payslip's earning lines (gross) or its earning lines of type basic (basic); update base_amount too. Lines with source 'manual' stay as the user set them. Then totals: gross_pay = sum of all earning lines; total_deductions = sum of deduction lines where borne_by = 'employee'; net_pay = gross_pay - total_deductions. Then refresh the run totals (total_gross, total_deductions, total_net, employee_count).

Part B, the 12 granted functions, privileges on interface MFIN_MONTHLY_PAYROLL:
1. fn_wfo_generate_payroll_run(p_organization_id bigint, p_payroll_month date) returns wfo.wfo_payroll_run. CREATE. Month must be a first-of-month date. One non-cancelled run per org per month. For each active employee, take compensation rows effective that month (status true). No rows: skip and count. Earning lines, one per compensation row: basic or basic_salary -> earning_type basic, 'Basic Salary'; hra -> hra, 'House Rent Allowances'; transport_allowance -> allowance, 'Transport Allowance'; other_allowance -> other, 'Other Allowances'; bonus -> bonus, 'Bonus'; wellbeing_subsidy -> allowance, 'Wellbeing Subsidy'; anything else -> other, label from the type. Display order: Basic Salary, House Rent Allowances, Transport Allowance, Other Allowances, Wellbeing Subsidy, Bonus, anything else (use the table's display-order column if it has one). calculation_method 'manual', source 'auto'. Then also apply active earning config rows (legal_entity_id null, effective that month) whose calculation_method is fixed, percentage_of_basic or percentage_of_gross; ignore 'manual' config rows. Deductions come from active deduction config rows: fixed -> fixed_amount; percentage_of_basic -> percentage of the basic compensation; percentage_of_gross -> percentage of gross; slab and manual -> 0. deduction_type must be one of pf_employee, pf_employer, pt, tds, advance, loan, other (else 'other'). borne_by 'both' counts as 'employee'. Run currency = the organization's currency_code. Write the skipped-employee sentence (for example '2 payslips generated, 9 employees skipped (no compensation)') into the run's notes. Run starts 'draft', run_by_auth_user_id = auth.uid().
2. fn_wfo_cancel_payroll_run(p_run_id uuid) - DELETE. Only when every payslip is draft; deletes those lines and payslips; run becomes 'cancelled'.
3. fn_wfo_payroll_runs(p_organization_id bigint) - READ. Run list as jsonb with counts and totals, newest month first.
4. fn_wfo_payroll_run_detail(p_run_id uuid) - READ. jsonb: the run plus its payslips with employee name and employee_number.
5. fn_wfo_payslip_detail(p_payslip_id uuid) - READ. jsonb: the payslip with earning and deduction lines in display order.
6. fn_wfo_set_payslip_line(p_kind text, p_line_id uuid, p_amount numeric) - UPDATE. p_kind is 'earning' or 'deduction'. Draft payslips only. Amount >= 0. Marks the line source 'manual'. Recalculates.
7. fn_wfo_add_payslip_line(p_payslip_id uuid, p_kind text, p_type text, p_label text, p_amount numeric) - UPDATE. Draft only. Type must pass the line table CHECK. Label trimmed and non-empty. source 'manual'.
8. fn_wfo_remove_payslip_line(p_kind text, p_line_id uuid) - UPDATE. Draft only, source 'manual' lines only.
9. fn_wfo_approve_payslip(p_payslip_id uuid) - APPROVE. Draft -> approved. Refuse if auth.uid() = the run's run_by_auth_user_id.
10. fn_wfo_publish_payslip(p_payslip_id uuid) - PUBLISH. Approved -> published. Write snapshot_json version 1 with: version, employee (id, name, number), organization_name, period (start, end), currency, paid_days (days in period), lop_days 0, earnings and deductions each with label, type, amount, borne_by, show_on_payslip, then totals (gross, total_deductions, net), remarks, published_at, published_by. No header fields: the template supplies those at download. Set gross_pay_inr, total_deductions_inr, net_pay_inr equal to the primary columns only when currency is INR, else leave them null.
11. fn_wfo_approve_payroll_run(p_run_id uuid) - APPROVE. Same self-approval refusal. Approves every draft payslip; run becomes 'processing', approved_at and approved_by set. Refuse if there is nothing to approve.
12. fn_wfo_publish_payroll_run(p_run_id uuid) - PUBLISH. Needs every non-cancelled payslip approved or published; publishes the approved ones; run becomes 'processed', published_at and published_by set.

Step 4. Write supabase/ats-adoption/rollbacks/ files for 12 and 13, 12_..._VERIFY.sql and 13_..._VERIFY.sql (selects only), and supabase/ats-adoption/tests/13_payroll_functions_TEST.sql for a local database. Use the seed shape in brief section 6. Cover: generate for 2026-10-01 gives 2 payslips; Udaya gross 18000, TDS 3240, net 14760, with Wellbeing Subsidy as one of four earning lines; Poorna gross 10000, TDS 1800, net 8200; run totals 28000 / 5040 / 22960; second generate refused; skip count in notes; set line recalculates totals and percentage deductions (Udaya transport 6000 -> 6500 gives gross 18500, TDS 3330, net 15170); the creator cannot approve, another user can; publish before approve refused; the snapshot has every key listed above and no header; edit after approve refused; cancel only when all draft; an employer-borne deduction does not reduce net; anon and PUBLIC cannot execute any of the functions; a caller from another organization is refused.

Step 5. Overwrite supabase/migrations/20261020110000_* and 20261020120000_* with the final text of 12 and 13 (and their rollbacks in supabase/rollbacks/), so each pair stays identical. Run the baseline checks again and compare. Do not touch the frontend in this task.
```

### Then you run (Supabase SQL Editor)

1. Paste `12_payroll_stage1_interface_registration_PROPOSED.sql`, run it, then its `_VERIFY.sql`. The VERIFY shows Payroll between Documents and Administration.
2. Paste `13_payroll_stage2_functions_PROPOSED.sql`, run it, then its `_VERIFY.sql`.
3. If either stops with an error, paste the message into Claude Code. The file is one transaction, so a failure changes nothing.

### Done when

- [ ] Baseline recorded; build, tests and lint match it
- [ ] 12 and 13 applied; both VERIFY files return rows
- [ ] The database check query shows `interface_rows` 1 and `payroll_fns` 12
- [ ] Payroll sits after Documents in the module order
- [ ] Local SQL tests passed, or Claude Code said plainly they were not executed
- [ ] `anon_exec` is false for every payroll function

## Prompt 2: EXPORT privilege, payroll roles, role-screen lockdown, seed

Run after files 12 and 13 are applied. About 40 minutes. Claude Code writes up to five SQL files; you run them, re-sync holders, then assign `PAYROLL_ADMIN` in the app.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task. Files 12 and 13 in supabase/ats-adoption/ are now applied on live.

TASK 2: EXPORT PRIVILEGE, PAYROLL ROLES, ROLE-SCREEN LOCKDOWN, SEED

Step 0. git status clean, git pull --rebase, run npm run build and npm test to record the baseline.

Step 1. Write supabase/ats-adoption/16_payroll_export_privilege_PROPOSED.sql. Insert privilege_code 'EXPORT' (name 'Export', status true) into admin.privilege, copying the column shape of the existing DOWNLOAD row (read supabase/ats-adoption/live-snapshots, or ask me for a read-only select if the snapshot is missing). Preflight: EXPORT absent, DOWNLOAD present. Named error PAYROLL_EXPORT_DRIFT. Add the rollback and a VERIFY. Do not add EXPORT to the FULL_ACCESS expansion.

Step 2. Write supabase/ats-adoption/17_payroll_roles_REVIEW.sql (a review file because it creates a role and grants). Brief section 5 is the specification.
(a) Create role PAYROLL_ADMIN (name 'Payroll Admin') the way existing roles such as FINAD were created: the role row, an active role_application for application MFIN so the role can be assigned (HRADMIN lacks one and cannot be assigned; do not repeat that), and any organization-level mapping FINAD has. Mirror whatever columns FINAD uses; if the snapshots do not show them, stop and ask me for a read-only query.
(b) Grant CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD and EXPORT on MFIN_MONTHLY_PAYROLL to PAYROLL_ADMIN: eight explicit ALLOW rows, never FULL_ACCESS. (Corrected: this text originally also named ORG_ADMIN; the database refused that, so it was removed on 30 October. MFIN_ADMIN receives the same eight in file 24.) Grant nothing to any other role. Do not touch the WFO_MY_PAYSLIPS grants.
(c) Preflight: MFIN_MONTHLY_PAYROLL is active; all eight privileges exist including EXPORT; PAYROLL_ADMIN does not exist; no role holds any privilege on MFIN_MONTHLY_PAYROLL yet. Add the rollback and a VERIFY that prints the role-by-privilege matrix for MFIN_MONTHLY_PAYROLL (it must show exactly one role, PAYROLL_ADMIN; file 24 later adds MFIN_ADMIN).
(d) Put the steps to re-materialise existing holders (admin.fn_sync_role_holders for PAYROLL_ADMIN, and for MFIN_ADMIN after file 24) in the file header. That function needs an authenticated administrator session, so find how the app calls it (search src/ and supabase/) and write the real steps; do not invent a SQL Editor call that has no auth.uid().

Step 3. Write supabase/ats-adoption/22_role_screen_lockdown_REVIEW.sql (optional for me to run). The owner's rule: only DTS_CORE_ADMIN and ORG_ADMIN may hold the screens USER_ROLES, ACCESS_ASSIGNMENTS, ACCESS_USER_ASSIGNMENTS and ACCESS_ROLE_PERMISSIONS. Set status = false (do not delete) on every active admin.role_interface_privilege row on those four interfaces whose role is neither DTS_CORE_ADMIN nor ORG_ADMIN. As of 30 October these belong to the legacy roles ADMIN (one person, in org 2), CREATE001 (two people) and ROLL001 (one person), the last two in org 180; READ01 has nobody. None of them is an ORG_ADMIN or DTS_CORE_ADMIN. The file first selects the exact rows it will switch off, with role_code, interface_code, privilege_code and the number of distinct people holding the role (count distinct auth_user_id and organization_id: admin.user_role has one row per interface, so counting rows overstates it), so I can see the impact. Preflight: DTS_CORE_ADMIN and ORG_ADMIN still hold their rows (never switch those off). Rollback: re-enable exactly the rows switched off, listed as literal values. VERIFY: who holds each of the four screens afterwards. Say in the header that the affected roles need their holders re-synced.

Step 4. Put a header comment at the top of 14_payroll_admin_role_grants_REVIEW.sql saying it is SUPERSEDED by 17 and must not be run. That is the only edit to 14.

Step 5. Seed file 15_dts_pvt_payroll_seed_PROPOSED.sql has never been applied, so you may edit it. Search it and its VERIFY for 'subsidy', 'outside', 'other payment' and 'gross' in comments, descriptions and change_reason text, and rewrite them so the wellbeing subsidy is an ordinary earning inside gross and the TDS description says 18 percent of gross including it. Do not change any amount, date, row count or the ledger version. Update the VERIFY expectations to the numbers in brief section 6 (Udaya 18000 / 3240 / 14760, Poorna 10000 / 1800 / 8200) and remove any other-payments column. Confirm it still applies cleanly after file 13.

Step 6. Report the exact run order for me: 16, 17, 22 (optional), 15, each followed by its VERIFY, and the holder re-sync steps.
```

### Then you run

1. `16_payroll_export_privilege_PROPOSED.sql`, then its VERIFY.
2. Read `17_payroll_roles_REVIEW.sql` top to bottom, run it, then its VERIFY. It lists one role, `PAYROLL_ADMIN` (trimmed form); file 24 later adds `MFIN_ADMIN`.
3. Read `22_role_screen_lockdown_REVIEW.sql`. It is optional but it is the fix for your rule that only ORG\_ADMIN and the root see the role screens. If you run it, afterwards check that the people holding `ADMIN`, `CREATE001` or `ROLL001` can still do what you expect.
4. `15_dts_pvt_payroll_seed_PROPOSED.sql`, then `15_dts_pvt_payroll_seed_VERIFY.sql`.
5. Re-sync holders as Claude Code described, for `PAYROLL_ADMIN` and `MFIN_ADMIN` (and any role file 22 touched).
6. In the app, as ORG\_ADMIN or core admin, give user A `PAYROLL_ADMIN`. User B, the second approver, is another organization admin (a `MFIN_ADMIN` holder) or another `PAYROLL_ADMIN`. Sign in as each once so their per-interface rows exist. Each must be able to enter organization 181.

### Done when

- [ ] `export_priv` is 1 and `roles` is 1 in the check query
- [ ] Seed VERIFY shows Udaya 18000 / 3240 / 14760 and Poorna 10000 / 1800 / 8200
- [ ] `components` is 6 and `compensation` is 7
- [ ] The role matrix shows `PAYROLL_ADMIN` (and `MFIN_ADMIN` after file 24), eight privileges each, nobody else
- [ ] User A and an organization admin (`MFIN_ADMIN`) see Payroll in the MFIN menu, after Documents. An HR user does not. (The screen itself is built in Prompt 5; the menu entry and grants show now.)
- [ ] If you ran 22: a user holding only `ADMIN`, `CREATE001` or `ROLL001` no longer sees the four role screens
- [ ] 14 is marked superseded

## Prompt 3: payroll templates on the invoice template table

Run after the seed is in. About 45 minutes. This is the one prompt that touches live invoice code, so Claude Code asks you for three function definitions first and writes an audit note you should read.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task. Files 12, 13, 15, 16 and 17 in supabase/ats-adoption/ are applied on live.

TASK 3: PAYROLL TEMPLATES ON THE INVOICE TEMPLATE TABLE

Step 0. git status clean, git pull --rebase, record the baseline (build, tests, lint).

Step 1. Read brief sections 3 and 8. Read src/features/mfin/services/mfin-invoice-render.ts, src/features/mfin/invoice/ and every migration or snapshot that defines mfin.invoice_template. Then ask me to run these three read-only queries in the SQL Editor and paste the full output, and WAIT for it: select pg_get_functiondef('mfin.fn_mfin_build_ar_invoice_render_model(uuid,uuid,jsonb)'::regprocedure); select pg_get_functiondef('mfin.fn_mfin_save_recurring_invoice_schedule(jsonb)'::regprocedure); select pg_get_functiondef('mfin.fn_mfin_rip_generate(date,bigint,uuid)'::regprocedure). Also search src/ and supabase/functions for any other reader of invoice_template and tell me what you find.

Step 2. Write supabase/ats-adoption/18_invoice_readers_AUDIT.md: for each reader, how it chooses a template (by id, by the default of a legal entity, or otherwise) and the exact change that makes it pick INVOICE templates only.

Step 3. Write 18_invoice_template_type_PROPOSED.sql (one transaction, named error PAYROLL_TEMPLATE_DRIFT):
(a) add template_type text not null default 'INVOICE' with a check in ('INVOICE','PAYROLL'); every existing row becomes INVOICE.
(b) replace invoice_template_layout_code_check with: (template_type = 'INVOICE' and layout_code = 'CLASSIC') or (template_type = 'PAYROLL' and layout_code = 'PAYSLIP').
(c) replace ux_invoice_template_default with a unique partial index on (legal_entity_id, template_type) where is_default and status = 'ACTIVE'. Leave UNIQUE (organization_id, legal_entity_id, template_code) as it is.
(d) patch the three reader functions with CREATE OR REPLACE so each picks or accepts INVOICE templates only. Keep signature, owner, security attributes, search_path, grants and comments exactly. A function that takes a template id from its caller must reject a PAYROLL template id. The preflight compares md5(pg_get_functiondef(...)) of each function with the md5 of the body I pasted and refuses on a mismatch.
(e) the preflight also checks: column absent, the check and index names as described, RLS still enabled on the table.
Add the rollback (it restores the original function bodies verbatim from what I pasted, deletes PAYROLL rows, drops the column and restores the old check and index) and a VERIFY.

Step 4. Write 19_payroll_template_preset_PROPOSED.sql: insert the one preset PAYROLL template for org 181 exactly as in brief section 8, idempotently (do nothing if template_code PAYSLIP_IN already exists for that legal entity). Preflight: org 181's legal entity exists; the template_type column exists (file 18). Rollback deletes only that row. VERIFY prints it.

Step 5. Frontend. In src/features/mfin/services/mfin-invoice-render.ts make listInvoiceTemplates return INVOICE templates only (filter template_type = 'INVOICE' in the query) and update the types. Search for any other client read of invoice_template and apply the same filter. Do not otherwise change invoice code or behaviour.

Step 6. Tests. Local SQL in supabase/ats-adoption/tests/18_template_type_TEST.sql: a PAYROLL default and an INVOICE default can coexist for one legal entity; a second INVOICE default is refused; a second PAYROLL default is refused; a PAYROLL row with layout CLASSIC is refused; an INVOICE row with layout PAYSLIP is refused; the invoice render model still resolves the INVOICE default when a PAYROLL default exists; each patched reader rejects or ignores a PAYROLL template id. TypeScript: listInvoiceTemplates filters by type. Run the whole existing invoice test set and report that it is unchanged.

Step 7. Report the run order: 18, its VERIFY, 19, its VERIFY.
```

### Then you run

1. When Claude Code asks, run its three `pg_get_functiondef` queries in the SQL Editor and paste the output back.
2. Read `18_invoice_readers_AUDIT.md`. It is the only change to live invoice code paths, so read it before running anything.
3. Run `18_invoice_template_type_PROPOSED.sql` and its VERIFY, then `19_payroll_template_preset_PROPOSED.sql` and its VERIFY.
4. Confirm the preset's company name, address and CIN against your sample payslip. If anything is wrong, say so and Claude Code writes a correction as a new file.
5. Open an invoice preview for org 181 in the MFIN app. It must look as before and still use the Classic template. This writes nothing.

### Done when

- [ ] `template_type_col` is 1 and `payroll_templates` is 1 in the check query
- [ ] The invoice preview for org 181 is unchanged
- [ ] Claude Code reported the existing invoice tests unchanged
- [ ] The preset's name, address and CIN are confirmed by you
- [ ] Local SQL tests passed, or reported as not executed

## Prompt 4: payslip download, template list, register export

Run after Prompt 3. About 40 minutes. This adds the three functions the PDF, the template picker and the CSV depend on, and the download log.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task. Files 12, 13, 15, 16, 17, 18 and 19 in supabase/ats-adoption/ are applied on live.

TASK 4: PAYSLIP DOWNLOAD, TEMPLATE LIST, REGISTER EXPORT

Step 0. git status clean, git pull --rebase, record the baseline (build, tests, lint).

Step 1. Write supabase/ats-adoption/20_payslip_download_PROPOSED.sql (a unique ledger version later than file 19's), with:
(a) wfo.wfo_payroll_download_log: log_id uuid primary key default gen_random_uuid(); organization_id bigint not null references admin.organization(organization_id) on delete cascade; kind text not null check (kind in ('payslip_pdf','register_csv')); payslip_id uuid references wfo.wfo_payslip(payslip_id) on delete cascade; run_id uuid references wfo.wfo_payroll_run(run_id) on delete cascade; template_id uuid references mfin.invoice_template(id) on delete set null; actor_auth_user_id uuid not null; created_at timestamptz not null default now(). RLS enabled, no grants to authenticated. Index on (organization_id, created_at desc).
(b) internal wfo.fn_payslip_access(p_payslip_id uuid, p_for_download boolean) returns text, granted to no one and called by the functions below. Both paths need an active session, admin.fn_session_must_change_password() not true, and payslip.organization_id = admin.fn_caller_organization_id(). The payslip must be published. Path 'employee': payslip.employee_id = wfo.fn_current_employee_id() and the caller holds READ (to view) or DOWNLOAD (when p_for_download) on WFO_MY_PAYSLIPS. Path 'payroll': the caller holds READ (view) or DOWNLOAD on MFIN_MONTHLY_PAYROLL in that organization. Anything else raises errcode 42501.
(c) wfo.fn_payslip_templates(p_payslip_id uuid) returns jsonb: the active PAYROLL templates of the payslip's organization, default first then by name, each as {id, code, name, is_default}. Access as in (b) with p_for_download false.
(d) wfo.fn_payslip_document(p_payslip_id uuid, p_download boolean default false, p_template_id uuid default null) returns jsonb. It needs snapshot_json (else raise PAYSLIP_SNAPSHOT_MISSING). Template: with p_template_id null use the organization's default active PAYROLL template, else the first by name, else null; with an id it must be an active PAYROLL template of the payslip's organization, otherwise raise PAYSLIP_TEMPLATE_INVALID. Return the template as {id, code, name, issuer_name, address_lines, footer_text, logo_path, variant, registration_label, registration_value}, where variant = field_options->>'variant' (default 'IN' for INR, 'US' otherwise). Year to date: for INR payslips the fiscal year starts on the 1 April on or before the payslip's period start, otherwise on 1 January; sum gross, total deductions, TDS (deduction lines of type tds) and net over the same employee's published payslips whose period start is inside that year and not after this payslip's; return {label ('FY 2026-27' or '2026'), from, to, payslip_count, gross, deductions, tds, net}. Return {payslip_id, run_id, access, snapshot, template, ytd}. Insert a download log row (kind payslip_pdf, with template_id) only when p_download is true.
(e) wfo.fn_payroll_register(p_run_id uuid) returns jsonb. EXPORT on MFIN_MONTHLY_PAYROLL. An array of rows: employee_number, employee_name, period_start, period_end, currency, gross_pay, tds, professional_tax, total_deductions, net_pay, status. Refuse when the run has no payslips. Insert a log row of kind register_csv.
Add the rollback, 20_..._VERIFY.sql (selects only) and tests in supabase/ats-adoption/tests/20_download_TEST.sql for a local database. Cover: the owner of a published payslip can view and download; another employee cannot; an employee with only READ can view but p_download true is refused; a payroll user with DOWNLOAD can; with READ only a payroll user can view but not download; a draft payslip is refused; a log row exists after a download and none after a view; the log row carries the template id; an invalid or foreign template id is refused; the default template is used when none is given; the year to date for Udaya's October payslip is gross 18000, deductions 3240, TDS 3240, net 14760, count 1; a user from another organization is refused; the register needs EXPORT and returns 2 rows with net 14760 and 8200; anon and PUBLIC cannot execute any of them.

Step 2. Write 20b_payroll_cascade_PROPOSED.sql, following the precedent in 01_ats_hardening_PROPOSED.sql and 01_cascade_live_vs_proposed.diff. Add the download log to admin.fn_delete_organization_cascade(bigint,text,text), deleting its rows before the payslips. Use the latest copy of that function in supabase/ats-adoption/live-snapshots as the base and put its md5 in the preflight so the file refuses to run if the live function has drifted (named error PAYROLL_CASCADE_DRIFT). If the snapshot is missing or old, tell me and stop; I will export the current function body for you. Add its rollback and VERIFY.

Step 3. Report the run order: 20, its VERIFY, 20b, its VERIFY.
```

### Then you run

1. Run `20_payslip_download_PROPOSED.sql` and its VERIFY.
2. Run `20b_payroll_cascade_PROPOSED.sql`. If it stops with `PAYROLL_CASCADE_DRIFT`, nothing changed: run `select pg_get_functiondef('admin.fn_delete_organization_cascade(bigint,text,text)'::regprocedure)`, give the result to Claude Code and ask it to regenerate 20b.
3. Run its VERIFY, then the database check query. Expected row: `1, 12, 3, 1, 1, 6, 7, 1, 1`.

### Done when

- [ ] The check query shows `download_fns` 3 and the whole row `1, 12, 3, 1, 1, 6, 7, 1, 1`
- [ ] Cascade patch applied, or deferred with a written reason
- [ ] `anon_exec` is false for all three new functions
- [ ] Local SQL tests passed, or reported as not executed

## Prompt 5: Monthly Payroll screen

Run once the database part is done (files 12 to 20b). About 60 minutes. No SQL for you to run; you try the screen at the end.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. The payroll database functions are applied on live: fn_wfo_generate_payroll_run, fn_wfo_cancel_payroll_run, fn_wfo_payroll_runs, fn_wfo_payroll_run_detail, fn_wfo_payslip_detail, fn_wfo_set_payslip_line, fn_wfo_add_payslip_line, fn_wfo_remove_payslip_line, fn_wfo_approve_payslip, fn_wfo_publish_payslip, fn_wfo_approve_payroll_run, fn_wfo_publish_payroll_run and fn_payroll_register. Their exact signatures and return shapes are in supabase/ats-adoption/13_payroll_stage2_functions_PROPOSED.sql and 20_payslip_download_PROPOSED.sql; read them.

RULES: do not touch the live database or write SQL in this task. No new npm dependencies. Reuse the existing WFO shell, component registry, route guards, latest-request guard, error helpers and design tokens. Do not add a menu entry, tab or route that is not granted by a database row; do not bypass hasPrivilege. component_key stays a frozen allowlist lookup, never a dynamic import. Every organization-scoped load resets on organization switch and ignores stale responses. An error is never rendered as an empty result. No mock data or browser storage presented as real records. Do not modify previewAuthStorage.ts. Keep existing comments.

TASK 5: MONTHLY PAYROLL SCREEN ON THE REAL FUNCTIONS

Step 0. git status clean, git pull --rebase, record the baseline (build, full tests, lint).

Step 1. Read src/features/wfo/services/wfo-payroll.service.ts, src/features/mfin/screens/MonthlyPayrollScreen.tsx, src/features/mfin/screens/PayslipDetailDrawer.tsx, src/features/mfin/pages/AdminMonthlyPayrollPage.tsx, the mfin.payroll.monthly entry in src/features/mfin/mfin-component-registry.ts, docs/wfo/WFO-PAYROLL-VISIBILITY.md if present and the existing tests around them. Keep the prototype's look and layout.

Step 2. Service. Replace direct table reads and the stage-2 calls with RPC wrappers, keeping existing exported names where they still make sense: listPayrollRuns(orgId), getPayrollRunDetail(runId), getPayslipDetail(payslipId), generatePayrollRun(orgId, monthFirstDay), cancelPayrollRun(runId), approvePayrollRun(runId), publishPayrollRun(runId), approvePayslip(id), publishPayslip(id), setPayslipLine(kind, lineId, amount), addPayslipLine(payslipId, kind, type, label, amount), removePayslipLine(kind, lineId), getPayrollRegister(runId). Remove legalEntityId from every call. Services throw on error; map Postgres messages to readable text with the existing error helpers; a permission error says what is missing. Add buildRegisterCsv(rows) (RFC 4180 quoting, header row, file name payroll-register-<org>-<YYYY-MM>.csv) and a download helper.

Step 3. MonthlyPayrollScreen. Remove the Legal Entity filter. Month picker (first of month). Summary strip: Employees, Gross, Deductions, Net, status chip (draft, processing, processed). Table: Employee, No., Gross, Deductions, Net, Status; a row opens the drawer. Toolbar: Generate (CREATE), Approve All (APPROVE), Publish All (PUBLISH), Export CSV (EXPORT), Cancel run (DELETE). Approve All and Publish All open a confirm dialog with the payslip count and net total. After Generate show the run's notes as a notice (for example 2 payslips generated, 9 employees skipped). Enable and disable each control with hasPrivilege and the state in the list below, but the server is the authority and its error is shown if it refuses. Money formatting uses the run currency (INR with Indian grouping, USD with US grouping).

Control / needs / enabled when:
- Generate / CREATE / no non-cancelled run for that month
- Edit, Add line, Remove / UPDATE / payslip is draft
- Approve All / APPROVE / a draft payslip exists and the caller did not generate the run
- Publish All / PUBLISH / an approved payslip exists
- Cancel run / DELETE / every payslip is draft
- Export CSV / EXPORT / the run has payslips
(Download PDF is added in the next task.)

Step 4. PayslipDetailDrawer. Show the earning lines (the Wellbeing Subsidy is one of them) and the deduction lines. While the payslip is draft and the caller has UPDATE: edit an amount inline (setPayslipLine), Add line (type from the allowed lists, label, amount), Remove on manual lines only. After any change reload the payslip and the run. Once approved or published the drawer is read-only and shows who approved and published and when. Per-payslip Approve and Publish buttons use the same rules.

Step 5. Tests, beside the code. Service: each wrapper calls the right rpc name with the right arguments, errors propagate, legalEntityId is gone. CSV: quoting of commas, quotes and newlines. Screen: loading, error with Retry, empty month; Generate disabled when a run exists; Approve All hidden or disabled without APPROVE; the self-approval refusal message is shown; a stale response after an organization switch is ignored; amounts format for INR and USD. Drawer: edit, add and remove call the service; read-only after approval.

Step 6. Re-run build, full tests and lint; compare with the baseline.
```

### Then you try it (this writes real rows to org 181)

1. Sign in as user A (`PAYROLL_ADMIN`), enter organization 181, open Monthly Payroll (it sits after Documents in the menu), pick October 2026, Generate. Expect 2 payslips and a notice about the skipped employees (9 today, 15 once file 25 has created the six missing employees); totals gross 28,000, deductions 5,040, net 22,960.
2. Open Udaya's payslip: Basic Salary 5,000, House Rent Allowances 2,000, Transport Allowance 6,000, Wellbeing Subsidy 5,000; gross 18,000, deductions 3,240, net 14,760. Edit Transport Allowance to 6,500 and watch the totals follow (18,500 / 3,330 / 15,170), then change it back.
3. Sign in as user B (another organization admin holding `MFIN_ADMIN`, or another `PAYROLL_ADMIN`). Approve All; user A cannot approve the run A generated. Publish All is real: it makes the October payslips visible to Udaya and Poorna in My Payslips, and a published run can no longer be cancelled. The figures come from your sample slips, so confirm them first, or stop after Approve All and publish once you are happy.
4. Export CSV and open it.
5. To redo from scratch, Cancel run works only while every payslip is still draft.

### Done when

- [ ] Build, tests and lint match the baseline or better
- [ ] Generate, edit, Approve All, Publish All and Export all work from the screen
- [ ] The run chip reads Draft, then Processing, then Processed
- [ ] A failed load shows an error with Retry, not an empty table

## Prompt 6: My Payslips, template picker and payslip PDF

Run after Prompt 5, with the October run published. About 75 minutes. Before you start, drop the two Noto Sans font files into the folder named below and attach your 'My payslips' prototype screenshot to the session; without them Claude Code builds with its fallbacks and tells you.

```text
You are continuing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Applied on live: wfo.fn_payslip_templates(uuid) and wfo.fn_payslip_document(uuid, boolean, uuid), which return the frozen payslip snapshot, the chosen template and the year to date as jsonb. Read their definitions in supabase/ats-adoption/20_payslip_download_PROPOSED.sql and the snapshot shape in 13_payroll_stage2_functions_PROPOSED.sql (fn_wfo_publish_payslip).

RULES: do not touch the live database or write SQL. No new npm dependencies; @react-pdf/renderer 4.9.0 is already installed. Reuse the WFO shell, registry, guards, latest-request guard, error helpers and design tokens (midnight navy and cobalt; green only for success). Registries are frozen allowlists: no dynamic import() driven by data. Every load resets on organization switch and ignores stale responses; an error is never drawn as empty. Do not modify previewAuthStorage.ts. Keep comments.

TASK 6: MY PAYSLIPS, TEMPLATE PICKER AND PAYSLIP PDF

Step 0. git status clean, git pull --rebase, record the baseline (build, full tests, lint).

Step 1. Read src/features/wfo/pages/MyPayslipsPage.tsx and its service calls (a plain table today), src/features/mfin/services/mfin-invoice-render.ts (resolveLogoDataUrl) and the invoice PDF pipeline in src/features/mfin/invoice (InvoiceDocument.tsx, render-pdf.ts, invoice-view.ts, InvoiceExportPanel.tsx and their tests). Mirror its pattern: a view-model builder, a layout-only document, a renderer that loads the engine with import() of two FIXED module paths, one blob used for preview and download. If a screenshot of the prototype's My payslips page is attached to this session, match it; brief section 9 is the written fallback. Brief section 10 is the PDF specification.

Step 2. Assets. Look in src/features/wfo/payslip/assets/ for NotoSans-Regular.ttf and NotoSans-Bold.ttf. If either is missing, tell me which and continue with the fallback (Helvetica, and 'Rs.' in place of the rupee sign). The logo comes from the chosen template's logo_path through the same resolver invoices use. When it is null or cannot be read (an employee may lack storage access), draw three blue chevrons with SVG polygons, and tell me which case happened.

Step 3. New module src/features/wfo/payslip/:
- payslip-document.ts: TypeScript types for the fn_payslip_document result (snapshot version 1, template, ytd, access) and parsePayslipDocument(json), which rejects a wrong version or missing fields with a clear error.
- amount-in-words.ts: Indian numbering for INR (Crore, Lakh, Thousand, Hundred; paise as 'and Fifty Paise'), ends 'Only'. 14760 -> 'Fourteen Thousand Seven Hundred Sixty Only'; 8200 -> 'Eight Thousand Two Hundred Only'; 100000 -> 'One Lakh Only'; 0 -> 'Zero Only'.
- money.ts: formatMoney(amount, currency) (INR: rupee sign, Indian grouping, two decimals; USD: dollar sign, US grouping) and formatMoneyCompact (from one lakh up, for example 1.23L; below that the full figure).
- payslip-view.ts: buildPayslipView(doc) returns the view model both renderers use: header lines from the template (organization name only when the template is null), title, summary rows, earnings and deductions zipped into equal-length row pairs, the gross and total-deductions row, the net block (Gross Earnings, Total Deductions, Net Pay), the amount in words (IN variant only), the footnote 'Total Net Payable = Gross Earnings - Total Deductions', remarks (omit the row when empty) and the footer from the template. The layout comes from template.variant: IN shows the registration line, Paid Days, LOP Days and the words row, title 'Payslip for the Month of <Month, YYYY>'; US shows EIN, title 'Earnings Statement', the pay period as MM/DD/YYYY to MM/DD/YYYY, no days and no words row.
- PayslipDocument.tsx: layout only, A4 portrait, exactly as brief section 10. Register Noto Sans from the assets; do not use a remote font URL.
- render-payslip-pdf.ts: renderPayslipPdf(doc, logoDataUrl) returns a Blob.
- PayslipOnScreen.tsx: brief section 9, reading the same view model: the donut, the Earnings and Deductions columns and the three year-to-date cards. Cards stack on narrow screens.
- PayslipTemplateDialog.tsx: a dialog with a Template select (from getPayslipTemplates, default preselected, hidden when the list is empty) and a Download button.
- payslip-download.ts: downloadPayslipPdf(payslipId, templateId) calls getPayslipDocument(id, true, templateId), resolves the logo, renders, and saves as Payslip-<employee number>-<YYYY-MM>.pdf.
- Service: getPayslipTemplates(payslipId) and getPayslipDocument(payslipId, forDownload, templateId?) calling rpc fn_payslip_document with p_download = forDownload.

Step 4. MyPayslipsPage: rewrite it to brief section 9. The month list comes from the live fn_my_payslips; selecting a month loads getPayslipDocument(id, false) with a latest-request guard and shows PayslipOnScreen. The Download PDF button appears only with DOWNLOAD on WFO_MY_PAYSLIPS and opens PayslipTemplateDialog. States: loading, an error with Retry, and an empty state. Keep the route, registry key and permissions as they are. There is no 'Request an older payslip' control.

Step 5. Admin side: in src/features/mfin/screens/PayslipDetailDrawer.tsx, for a published payslip add View payslip (PayslipOnScreen in a dialog) and Download PDF (DOWNLOAD on MFIN_MONTHLY_PAYROLL, through PayslipTemplateDialog), and add a Download PDF row action to the Monthly Payroll table.

Step 6. Tests. amount-in-words: the cases above plus 18000 'Eighteen Thousand Only' and a paise case. money: Indian grouping and the compact form. View builder: the Udaya fixture (earnings Basic Salary 5,000, House Rent Allowances 2,000, Transport Allowance 6,000, Wellbeing Subsidy 5,000; Professional Tax 0, TDS 3,240; gross 18,000; net 14,760; words 'Fourteen Thousand Seven Hundred Sixty Only'); the Poorna fixture (net 8,200); a US fixture; a null-template fixture (organization name only). The parser rejects a bad version. PayslipDocument renders to a non-empty Blob for IN and US (follow the invoice document test). Dialog: default preselected, passes the chosen template id, select hidden when there are no templates. Page: list, detail, the year-to-date cards show the ytd values, download calls the rpc with p_download true and the chosen template, error with Retry, the button is hidden without DOWNLOAD, the text 'Request an older payslip' is absent. Drawer: View and Download appear only when published.

Step 7. Look at the result. Render the IN, US and no-template fixtures to PDF in a scratch directory outside the repo, rasterise the pages to PNG, view them, and fix visible defects (clipped rupee sign, overflow, wrong order, missing logo). If you can, also screenshot PayslipOnScreen and compare it with the prototype. Report what you saw, not just that tests passed.

Step 8. Re-run build, full tests and lint; compare with the baseline.
```

### Then you try it

1. Put the two Noto Sans `.ttf` files in `src/features/wfo/payslip/assets/` and attach your prototype screenshot before you start.
2. Open Monthly Payroll, open a published payslip, View payslip, then Download PDF and pick the template. Compare the PDF with your sample slip.
3. As Udaya or Poorna, or an HR user who has a published payslip, open My Payslips and repeat from the employee side. An HR user with no published payslip sees the empty state.

### Done when

- [ ] Build, tests and lint match the baseline or better
- [ ] The downloaded PDF has the template's company header, the Earnings and Deductions table with Wellbeing Subsidy as an earning, and for Udaya 'Total Net Payable ₹14,760.00 (Fourteen Thousand Seven Hundred Sixty Only)'
- [ ] The on-screen view shows the same numbers, the donut and the three year-to-date cards
- [ ] The template dialog appears with the default preselected
- [ ] One row exists in `wfo_payroll_download_log` per download (with the template id) and none per view
- [ ] Claude Code described the rendered PNGs, not only test results

## Prompt 7: tests, audit and runbook

Run last of the build prompts. About 45 minutes. Claude Code promotes the applied SQL into migrations, adds the static and read-only audits, writes the runbook, and reports the final counts. Edit the list of applied files in the first line if one was not applied.

```text
You are finishing the Druthion One payroll build on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task. The owner confirms these files are applied on live: 12, 13, 15, 16, 17, 18, 19, 20 and 20b in supabase/ats-adoption/.

TASK 7: PROMOTE, AUDIT, DOCUMENT

Step 0. git status clean, git pull --rebase, record the baseline (build, full tests, lint, Workforce tests).

Step 1. Promote. For each applied file add an identical timestamped copy in supabase/migrations/ using the version the file records in its own ledger insert, and its rollback in supabase/rollbacks/. Files 12 and 13 already have copies: confirm they are byte-identical. The review files (17, 21, 22) and the AUDIT note stay in supabase/ats-adoption/. Check that every migration has a rollback.

Step 2. Static check script supabase/ats-adoption/tests/static_checks.sh (grep-based, no database). For every proposed payroll file 12, 13, 16, 18, 19, 20 and 20b it fails when: a function lacks SECURITY DEFINER or a fixed search_path; a function lacks the revoke from PUBLIC and anon or the grant to authenticated; a granted function lacks the calls to fn_session_must_change_password and fn_caller_organization_id; the file lacks begin, commit, a postcheck or notify pgrst; there is no matching rollback. For the frontend it fails when payroll code (src/features/wfo, plus MonthlyPayrollScreen.tsx, PayslipDetailDrawer.tsx and AdminMonthlyPayrollPage.tsx under src/features/mfin) reads a wfo_payslip, wfo_payroll_run or line table with .from(...), when legalEntityId remains in payroll code, when payroll code uses localStorage or sessionStorage, when listInvoiceTemplates lacks the INVOICE filter, or when the text 'Request an older payslip' appears. Run it and fix what it finds.

Step 3. Local SQL suite. Add supabase/ats-adoption/tests/run_payroll_suite.sh that runs 13_payroll_functions_TEST.sql, 18_template_type_TEST.sql and 20_download_TEST.sql against a local Postgres and prints one PASS or FAIL line per test. Run it if a local database exists; otherwise say not executed.

Step 4. Read-only audit for live: supabase/ats-adoption/payroll_final_audit_READONLY.sql, selects only, returning rows (check_name, result 'OK' or 'FAIL', detail):
1. The 12 payroll functions plus fn_payslip_templates, fn_payslip_document and fn_payroll_register exist (15 in all); none is executable by anon or PUBLIC.
2. wfo_payroll_download_log has RLS enabled and authenticated holds no table grant.
3. Every published payslip has snapshot_json with version 1.
4. Every payslip: net_pay = gross_pay - total_deductions (tolerance 0.005).
5. Every run: totals and employee_count equal the sums over its non-cancelled payslips.
6. Run status is consistent: processed means every payslip published; processing means none is draft.
7. No payslip was approved by the user who generated its run.
8. On MFIN_MONTHLY_PAYROLL exactly PAYROLL_ADMIN and MFIN_ADMIN hold grants, each exactly CREATE, READ, UPDATE, DELETE, APPROVE, PUBLISH, DOWNLOAD and EXPORT; no other role holds anything; none holds FULL_ACCESS.
9. Organization 181 has 6 component rows, 7 compensation rows and one default active PAYROLL template.
10. Templates: every legal entity has at most one active default per template_type; INVOICE rows use layout CLASSIC and PAYROLL rows use PAYSLIP.
11. Role screens: DTS_CORE_ADMIN and ORG_ADMIN are the only roles holding any privilege on USER_ROLES, ACCESS_ASSIGNMENTS, ACCESS_USER_ASSIGNMENTS and ACCESS_ROLE_PERMISSIONS. Otherwise FAIL and list the extra roles in detail. Expect FAIL (ADMIN, CREATE001, ROLL001, READ01) until the owner runs file 22.
12. HR: HRADMIN, HRMANAGER and EMPLOYEE hold no privilege on MFIN_MONTHLY_PAYROLL, and EMPLOYEE still holds READ and DOWNLOAD on WFO_MY_PAYSLIPS.

Step 5. Unit and component tests. Run the whole suite and the Workforce tests; fix any test the payroll work broke. Compare with the baseline and report the counts.

Step 6. Docs. Add docs/payroll/PAYROLL-RUNBOOK.md: the monthly routine (a payroll admin generates and reviews, a different person approves and publishes, employees view and download); the two roles that hold payroll and why nobody else does; that the approver must differ from the person who generated the run, so a single-person company needs a second user; who may assign roles; how to cancel a draft run; how to change the TDS rate (a single UPDATE on the wfo_payroll_component_config row with component_type 'tds', shown as a snippet for the owner to run); how to add or change an employee's compensation; how to add or change a payroll template (an INSERT or UPDATE snippet on mfin.invoice_template with template_type 'PAYROLL', layout_code 'PAYSLIP', the field_options keys variant, registrationLabel and registrationValue, logo_path, and the one-default-per-legal-entity rule); the one-run-per-month rule; and the known limits (LOP is 0, Professional Tax slab not yet supplied, TDS is flat 18 percent not a slab computation, US not seeded, no template editor screen). Update ROADMAP.md with the deferred items from the scope (IMPORT, bank and statutory files, Statutory Liabilities, Payroll Setup, template editor screen, attendance LOP, email delivery, US seed, role hierarchy) and add a note that HRADMIN has no role_application and cannot be assigned. Add a row for the runbook to the documentation table in CLAUDE.md.

Step 7. Final report: what is done, what is deferred, the audit and static results, test counts.
```

### Then you run

1. Read-only on live: paste `payroll_final_audit_READONLY.sql` into the SQL Editor. Every row must say OK, except the role-screen row until you run file 22 or accept those roles knowingly.
2. Run the end-to-end script in the last section.

### Done when

- [ ] `static_checks.sh` passes
- [ ] The local SQL suite passed, or Claude Code said plainly it was not executed
- [ ] Full tests and Workforce tests match the baseline or better; lint shows only the known `previewAuthStorage.ts` issue
- [ ] The live audit returns only OK rows (the role-screen row decided by you)
- [ ] Runbook, ROADMAP and CLAUDE.md updated

## Prompt 8: role hierarchy (optional, last)

Independent of payroll. It changes how roles are assigned and how grants are edited, which every other check relies on, so do it only when the rest is done and you have an hour to spare. Payroll works without it.

```text
You are continuing the Druthion One work on branch payroll-prototype (the owner's override of the 'uday' line in docs/wfo-specs/WFO-RULES.md, for this build only). Read CLAUDE.md, docs/AUTH-AND-RBAC.md, docs/wfo-specs/WFO-RULES.md and docs/payroll/PAYROLL-BUILD-BRIEF.md first, in full. If the brief is missing, stop and tell me to run Prompt 0. Its section 2 rules apply to this task. This change is a review file (it edits roles, grants and the functions that guard them) plus a proposed migration with a rollback and a VERIFY. Do not guess function bodies: when you need the live definition of a function, ask me for one read-only query and wait.

TASK 8: ROLE HIERARCHY

Step 0. git status clean, git pull --rebase, record the baseline.

Step 1. Find and report, before writing anything: (a) the functions behind assigning a role to a user (the screens USER_ROLES, ACCESS_ASSIGNMENTS, ACCESS_USER_ASSIGNMENTS) and behind editing role grants (screen ACCESS_ROLE_PERMISSIONS); (b) how fn_sync_role_holders re-materializes user_role rows; (c) whether any function already reads admin.role.parent_role_id. Ask me for the live definitions you cannot find in supabase/ats-adoption/live-snapshots. Today every existing role has an empty parent_role_id (PAYROLL_ADMIN is new and empty too) and privileges do not flow from parent to child; keep it that way.

Step 2. Write supabase/ats-adoption/21_role_hierarchy_REVIEW.sql (one transaction, named preflight errors):
(a) Fill parent_role_id by role_code, never by hard-coded id: ORG_ADMIN under DTS_CORE_ADMIN; MFIN_ADMIN, WFO_ADMIN and PAYROLL_ADMIN under ORG_ADMIN; FINAD and OWNER under MFIN_ADMIN; CONTROLLER, ACCOUNTANT and AUDITOR under FINAD; AP_ADMIN and AR_ADMIN under ACCOUNTANT; HRADMIN under WFO_ADMIN; HRMANAGER under HRADMIN; EMPLOYEE under HRMANAGER. DTS_CORE_ADMIN stays the only root. PAYROLL_ADMIN sits under ORG_ADMIN, not MFIN_ADMIN, because the assignment rule below would stop MFIN_ADMIN assigning a role that holds a screen MFIN_ADMIN lacks. Leave the legacy roles ADMIN, CREATE001, ROLL001 and READ01 without a parent and list them in your report. Preflight: every role code exists and every parent is currently empty.
(b) admin.fn_role_descendants(p_role_id) returning the role and everything below it, guarding against cycles.
(c) The assignment rule, enforced in the functions found in Step 1 for both assignment and grant edits: a caller may assign a role, or edit its grants, only when (1) the role is one of the caller's own roles or sits below one of them, and (2) the role holds no privilege on a screen the caller does not hold. A refused call names the rule.
(d) The one-root rule: the assignment function refuses a second active DTS_CORE_ADMIN holder in the same organization.
Step 3. Rollback: parent_role_id back to empty and the previous function bodies restored from the definitions I gave you. Write a VERIFY (the tree, one row per role with depth) and a local TEST: an ORG_ADMIN can assign MFIN_ADMIN, PAYROLL_ADMIN and everything below them but not DTS_CORE_ADMIN; a PAYROLL_ADMIN holder can assign nothing; a holder of an HR role is refused because HR holds no assignment screens; a role carrying a screen the caller lacks is refused; a second core admin in one organization is refused; a cycle is refused.
Step 4. Report the run order and what each step changes. Do not touch the frontend.
```

### Then you run

1. Give Claude Code the read-only function definitions it asks for.
2. Read `21_role_hierarchy_REVIEW.sql` fully, run it, then its VERIFY.
3. In the app, as an ORG\_ADMIN holder, try to assign `DTS_CORE_ADMIN` to someone: it must be refused. As an HR user, confirm there is still no way to assign a role.

### Done when

- [ ] The VERIFY tree matches the proposed tree, with `DTS_CORE_ADMIN` the only root
- [ ] The refusals above happen in the app, not just in tests
- [ ] Payroll still works for users A and B after the change

## Final acceptance script

Run this once, top to bottom, after Prompt 7. You need user A (`PAYROLL_ADMIN`), user B (another organization admin holding `MFIN_ADMIN`, or a second `PAYROLL_ADMIN`), an HR user H (holding `HRMANAGER` or `EMPLOYEE` and no MFIN role) and, if possible, Udaya or Poorna. Steps 3 to 13 write real rows to org 181; step 8 is the one employees will see.

| # | Who | Do | Expect |
| --- | --- | --- | --- |
| 1 | You, SQL Editor | Run the database check query from the design section | `1, 12, 3, 1, 1, 6, 7, 1, 1` |
| 2 | You, SQL Editor | Run `payroll_final_audit_READONLY.sql` | Every row OK. The role-screen row lists ADMIN, CREATE001 and ROLL001 until you run file 22 or accept them knowingly |
| 3 | A | Monthly Payroll (after Documents in the menu), org 181, October 2026, Generate | 2 payslips; notice says 9 employees skipped; chip Draft; totals gross 28,000, deductions 5,040, net 22,960 |
| 4 | A | Open Udaya's payslip | Earnings: Basic Salary 5,000, House Rent Allowances 2,000, Transport Allowance 6,000, Wellbeing Subsidy 5,000; gross 18,000. Deductions: Professional Tax 0.00, TDS 3,240.00. Net 14,760 |
| 5 | A | Change Transport Allowance to 6,500, then back to 6,000 | At 6,500: gross 18,500, TDS 3,330, net 15,170. Back at 6,000 the figures in step 4 return |
| 6 | A | Approve All on the October run | Refused: you cannot approve a run you generated. The same refusal applies to an organization admin who generated the run |
| 7 | A | Generate November 2026, then Approve All | Refused for the same reason. Cancel run removes it |
| 8 | B | October run: Approve All, then Publish All | Chip goes Processing, then Processed. Both payslips are now visible to their employees |
| 9 | B | Export CSV | 2 data rows; Udaya net 14,760.00, Poorna net 8,200.00 |
| 10 | B | View payslip, then Download PDF for Udaya, keeping the default template | The dialog lists 'DTS Payslip (India)'. A4 PDF named `Payslip-EMP-000003-2026-10.pdf`: company header and CIN from the template, Earnings and Deductions table with Wellbeing Subsidy as an earning, gross 18,000.00, TDS 3,240.00, 'Total Net Payable ₹14,760.00 (Fourteen Thousand Seven Hundred Sixty Only)' |
| 11 | B | Download PDF for Poorna | ₹8,200.00 (Eight Thousand Two Hundred Only); TDS 1,800.00 |
| 12 | Udaya or Poorna | My Payslips, open October, Download PDF | Month list, donut, Earnings and Deductions, three year-to-date cards (Udaya: gross 18,000, deductions 3,240, net 14,760); the PDF has the same figures; no other employee's payslip is listed |
| 13 | H | Sign in, look at the menus, then type the Monthly Payroll URL and the four role-screen URLs | Menus show the profile and My Payslips only; no Payroll module and no role-assignment or role-permission screens; the typed URLs show no access. If H has a published payslip they can download it, otherwise the empty state shows |
| 14 | Any | Switch organization to DTS LLC and back | No October data shows under DTS LLC; no stale flash when returning |
| 15 | Any | Block the network in the browser tools and reload Monthly Payroll | An error with Retry, not an empty table |
| 16 | You, SQL Editor | Re-run step 2, then `select kind, count(*) from wfo.wfo_payroll_download_log group by kind` | All OK; `payslip_pdf` equals the PDFs you downloaded (3 for steps 10 to 12), `register_csv` is 1 |
| 17 | You | Open an invoice preview for org 181 | Unchanged, still using the Classic template |

### Sign-off

- [ ] Steps 1 and 2 pass
- [ ] Generate, edit, approve, publish and export pass (3 to 9)
- [ ] The PDFs and the on-screen view match your sample payslip and prototype (10 to 12)
- [ ] HR sees only the profile and their own payslips, and no role screens (13)
- [ ] Org switch and error state pass (14 and 15)
- [ ] Download log counts match and invoices are unchanged (16 and 17)
- [ ] Build, tests and lint match the Prompt 7 report
- [ ] Prompt 8 done, or consciously left for later

### If something fails

Note the step number, what you saw, and the exact message. Paste those into Claude Code with: 'Acceptance step N failed on payroll-prototype. Read docs/payroll/PAYROLL-BUILD-BRIEF.md, reproduce it with a test first, then fix it, keeping the rules in the brief.' Do not edit an applied migration; a database fix is a new proposed file.
