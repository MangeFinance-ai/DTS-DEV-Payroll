# Payroll visibility: current diagnosis and review plan

Date: 2026-10-21. This investigation is based on the live catalog findings
supplied for this task and repository inspection. No database change was
applied.

## Why My Payslips did not render

The live WFO_MY_PAYSLIPS interface is granted and materialized for all 19
EMPLOYEE holders, but its component_key is wfo.payslips.my. Before this change,
that key had no entry in the frozen WFO component registry, and there was no
employee payslips page. buildWfoNavigation() calls resolveWfoComponent() before
admitting a route; an unknown key makes it drop the interface. Therefore
/wfo/payslips was neither in the WFO navigation tree nor routable by WfoRoutes.
The grant itself was not the defect.

The key now resolves to MyPayslipsPage. It lists only published payslips for
the employee UUID returned by wfo.fn_current_employee_id() and rechecks that
employee and published status before loading detail lines. Reads still rely on
the live table RLS policies as the authorization boundary; the frontend filter
is not a substitute for RLS. No PDF or download-generation endpoint is present
in this code, so the page currently displays payslip details only.

## Payroll screens and data paths in this checkout

| Screen / route | Component registration | Services and reads/writes | RPCs |
|---|---|---|---|
| My Payslips, /wfo/payslips | wfo.payslips.my → MyPayslipsPage (added in this change) | listMyPayslips, getMyPayslipDetail, listEarningLines, listDeductionLines; reads wfo_payslip, wfo_payslip_earning, wfo_payslip_deduction | fn_current_employee_id() resolves the caller's employee UUID. No PDF/download RPC is present. |
| Monthly Payroll, /mfin/payroll/monthly | mfin.payroll.monthly → AdminMonthlyPayrollPage → MonthlyPayrollScreen | findPayrollRun, listPayslipsForRun, getPayslip, line readers and draft line amount updates; also reads employees/departments for labels | fn_wfo_generate_payroll_run(p_organization_id,p_payroll_month), fn_wfo_approve_payslip(p_payslip_id), fn_wfo_publish_payslip(p_payslip_id). The checked-in service treats PGRST202 as backend-pending based on its prior live check; the four later live-only migration versions supplied here may supersede that finding. Confirm exact live signatures/definitions before calling them unavailable. |
| Payslip administration detail | Not a separate route or component; PayslipDetailDrawer is part of Monthly Payroll | Reads one payslip and its earning/deduction lines; draft line amount edits use direct table updates and the live lock trigger | Approve and publish call the two RPCs above. |
| Payroll component configuration | No page, route, registry key, or service operation exists. Only the table name wfo_payroll_component_config is registered in src/lib/db.ts. | No code path reads or writes this table. | None. |
| Statutory liabilities | No page or component exists in the checkout. The old proposed registration file calls it a stub. | None. | None. |

wfo.payslips.my was missing before this task and is now registered. WFO's route
builder validates the registry key before adding /wfo/payslips, so that single
mapping is what allows the existing grant-backed interface to render. The MFIN
Monthly Payroll screen was already registered under mfin.payroll.monthly; the
current live issue there is the lack of any interfaces under module 26, not a
missing React registry entry.

## Where payroll belongs

Keep employee self-service in WFO and payroll administration in MFIN. The
tables' physical schema (wfo) does not decide product ownership:

- WFO already owns employee-facing work and the live WFO_MY_PAYSLIPS grant.
  The new page is strictly self-service and exposes only the caller's published
  slips.
- Payroll runs, approvals, publication, and configuration are organization
  finance operations. The existing Monthly Payroll screen, its
  mfin.payroll.monthly registry entry, and its server authorization checks
  already use MFIN identity/interface MFIN_MONTHLY_PAYROLL.
- Splitting a payslip drawer into a second admin interface would duplicate the
  same screen and grant boundary without a separate route today.

### Proposed module and interface rows

Use MFIN application / module 26 (MFIN_PAYROLL) for administrative payroll.
Set the module route to /mfin/payroll as the landing/container path, with the
first navigable page at /mfin/payroll/monthly. The live application-module
route is currently null; route the child interface explicitly as below. The
module route is a proposal and must be checked against deployed MfinRoutes
module-container handling before it is written.

| Interface code | Label | Module | Route | Component key | State |
|---|---|---|---|---|---|
| MFIN_MONTHLY_PAYROLL | Monthly Payroll | MFIN / 26 | /mfin/payroll/monthly | mfin.payroll.monthly | Existing code and component; add the missing live interface row. It covers runs, run payslips, and the payslip detail drawer. |
| MFIN_PAYROLL_COMPONENTS | Payroll Components | MFIN / 26 | /mfin/payroll/components | Not available | Do not register yet. There is no component-configuration screen or service in code. Add only after a screen and service exist. |

Do not create a second admin payslip interface while the payslip editor remains
a drawer inside Monthly Payroll. Do not register the proposed statutory
liabilities stub as a working screen. Keep the existing WFO_MY_PAYSLIPS
interface in WFO module 19 at /wfo/payslips.

## Proposed grants

The separate review file is
supabase/ats-adoption/14_payroll_admin_role_grants_REVIEW.sql. It is
intentionally not in supabase/migrations/ and has not been run. It expects the
MFIN interface row to be registered first. The matrix is:

| Interface | Role code | Privileges |
|---|---|---|
| MFIN_MONTHLY_PAYROLL | MFIN_ADMIN | FULL_ACCESS |
| MFIN_MONTHLY_PAYROLL | FINAD | CREATE, READ, APPROVE, PUBLISH, DOWNLOAD |
| MFIN_MONTHLY_PAYROLL | HRADMIN | CREATE, READ, UPDATE |
| WFO_MY_PAYSLIPS (already live) | EMPLOYEE | Keep existing READ, DOWNLOAD; the supplied live check confirms all 19 current holders have materialized rows. |
| WFO_MY_PAYSLIPS (already live) | WFO_ADMIN | Keep existing FULL_ACCESS. |
| WFO_MY_PAYSLIPS | ORG_ADMIN | No grant recommended by default: this is the employee's own payslip page, not an organization-wide payroll screen. |

The MFIN role codes and suggested privileges match the earlier repository
payroll registration proposal; verify the role and privilege catalog against
live before running the review file. The file resolves ids by code and aborts
if a required role, interface, or privilege is missing or ambiguous.

After role/interface grant definitions are changed, materialize the new
interfaces for existing holders by calling admin.fn_sync_role_holders(p_role_id)
once for each affected role from an authenticated administrator session
authorized to synchronize that role in every organization where it is held.
Verify active admin.user_role rows for each role and the new interface after
synchronization. Do not edit materialized holder rows directly, and do not use
admin.app_user or legacy numeric user ids. The supplied check confirms
EMPLOYEE's My Payslips rows are already materialized; no refresh is needed for
that unchanged grant.

Recommended review/apply order:

1. Review and reconcile the four live-only migration records below.
2. Prepare the interface-registration migration for MFIN_MONTHLY_PAYROLL and
   review/apply it through the migration process. Do not apply the old
   proposed file blindly.
3. Review and run the separate grant file after the interface exists.
4. Synchronize each affected MFIN role holder through the supported
   authenticated role synchronization path, then verify current holders.

## Four live-only migration records

The supplied applied-migration list includes these live versions, with no
matching migration files in this checkout:

| Live version | Repository status |
|---|---|
| 20261020225416 | Live-only; exact migration name/source not present here. |
| 20261020225438 | Live-only; exact migration name/source not present here. |
| 20261020225805 | Live-only; exact migration name/source not present here. |
| 20261020225810 | Live-only; exact migration name/source not present here. |

The checkout has older payroll files marked PROPOSED -- NOT APPLIED
(20261020110000_payroll_stage1_interface_registration.sql and
20261020120000_payroll_stage2_functions.sql) plus the 11/12/13 ATS adoption
drafts. Their headers and timestamps do not match the four live versions, so
they are not evidence of the SQL that was applied.

Reconcile by first recording each exact (version, name) from the live
supabase_migrations.schema_migrations ledger and retrieving the original
deployment SQL from migration artifact/release history. If that source is
unavailable, capture the current live definitions and catalog state for each
object the migration changed (functions via pg_get_functiondef, triggers via
pg_get_triggerdef, policies, constraints, grants, and table definitions) and
label the result as a catalog reconstruction, not as the original migration
text. Add canonical files to repository history with their exact original
version/name and an explicit reconciliation note. Do not edit the live
database, reapply them, or replay them as new migrations. Before committing any
recovered migration files, compare local and remote migration ledgers and
confirm these versions remain recorded as applied.
