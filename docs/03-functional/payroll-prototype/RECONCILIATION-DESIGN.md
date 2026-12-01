# Payroll reconciliation: design only (S7, 2 Nov 2026)

**Status: design. Nothing here is built.** There is no SQL file, no interface row and no code for it.

**Why it is not built, in one sentence:** reconciliation compares three things (the payroll register, the bank, the ledger) and two of them do not exist for payroll today: payroll does not post to the ledger, and nothing records a salary payment (the run status `paid` exists, but no function sets it and there are no payment rows), so a screen built now would compare a register to nothing.

## 1. Inputs

| Input | Where it comes from today | State |
|---|---|---|
| Payroll register of one run | `wfo.fn_payroll_register(run_id)` (file 20), one row per payslip: employee number and name, gross, tax at source, professional tax, total deductions, net pay, status. Exporting it needs EXPORT on Pay runs and writes a download-log row | Exists |
| Bank statement lines | `mfin.bank_statement` and `mfin.bank_statement_line`, imported by the bank statement import screen. The bank reconciliation layer (`mfin_p7a_01_bank_reconciliation_PROPOSED.sql`) stores a reconciliation per statement (`mfin.bank_reconciliation`) and one match per statement line (`mfin.bank_reconciliation_match`: `statement_line_id`, `gl_line_id`, `rule_code` R1 to R4 or MANUAL, `confidence`, `status` SUGGESTED / CONFIRMED / EXCEPTION / REJECTED, `disposition`, `statement_amount`, `gl_amount`). A CONFIRMED match requires `statement_amount = gl_amount` | Exists for company bank accounts. Salary payments would be debits on the statement of the salary account |
| Ledger accounts payroll will post to | Salary expense, employer contributions expense, net pay payable, statutory liabilities, other deductions payable. These are the five lines the Run payroll preview already shows ("Nothing is posted today") | Accounts to be chosen in Setup section 10 (Ledger accounts, "Later"); no postings exist |

## 2. Checks (rules-based and deterministic; no AI ranking)

**(a) Register against bank.** For each employee in the register of one approved run, find bank debits on the salary account inside a window set by the run (from the pay date, when Setup has one, else from the first of the next month, for a configurable number of days) where the amount equals the register net pay to the cent and the reference or payee text carries the employee's number or name. Same employee and same amount is a match. Amount only, with a different payee, is never a match; it is shown as an unexplained bank line.

**(b) Register totals against the ledger.** Add up the register (gross, employee deductions by statutory code, employer cost, net pay) and compare each total with the posted payroll journal of that run, account by account: salary expense with gross; employer contributions expense with employer cost; net pay payable with net pay; statutory liabilities with employee statutory deductions plus employer cost; other deductions payable with the remaining employee deductions.

Both checks are arithmetic on numbers already stored. Nothing is guessed, nothing is ranked by a model, and every match rule is written down so an auditor can re-run it.

## 3. Output

One summary table per run:

| Employee or item | Payroll register amount | Bank amount | Ledger amount | Difference | Status | Explanation |
|---|---|---|---|---|---|---|

* **Status** is one of Matched, Mismatch, Missing in bank, Missing in ledger.
* **Difference** is register minus the other side (bank for the employee rows, ledger for the account rows); a Matched row is 0.00.
* Below the table: the count and the total amount of Matched, Mismatch, Missing in bank and Missing in ledger rows, and one suggested action for each exception (section 4).
* Employee rows come from check (a); item rows (salary expense, net pay payable, statutory liabilities, other deductions payable, employer cost) come from check (b).

## 4. Explanation rules (fixed, labelled "possible")

Explanations are fixed text attached by a rule. They are hints for a person, never conclusions, and each says "possible":

| Rule | Explanation shown |
|---|---|
| The difference is divisible by 9 | "Possible transposed digits." |
| A register row has no bank line | "Possible failed or unreleased payment." |
| A bank line has no register row | "Possible wrong payee." |
| A register total has no posted journal line | "Possible journal not posted." |

Suggested actions are text only ("Reissue the payment", "Check the payee on the bank line", "Review a correcting journal"). **Nothing is ever posted or paid automatically** by this screen.

## 5. Illustration only (not data)

> This table is an invented example to show the layout. It is not from any database.

| Employee or item | Payroll register | Bank | Ledger | Difference | Status | Explanation |
|---|---|---|---|---|---|---|
| Employee A | 4,200.00 | 4,200.00 | n/a | 0.00 | Matched | |
| Employee B | 3,850.00 | 3,580.00 | n/a | 270.00 | Mismatch | Possible transposed digits (270 is divisible by 9) |
| Employee C | 5,100.00 | no bank line | n/a | 5,100.00 | Missing in bank | Possible failed or unreleased payment |

## 6. What must exist first (each its own slice)

1. **Payroll posting to the ledger.** A function that, for one approved run, creates one balanced journal in the organization's book from the five lines above, exactly once per run, and records the journal id on the run.
   * Proposed: `wfo.wfo_payroll_run.journal_entry_id uuid null` (or a link table `wfo.wfo_payroll_run_posting(run_id, journal_entry_id, posted_at, posted_by)`); `wfo.fn_payroll_post_run(p_run_id uuid) returns jsonb`; setup rows mapping each of the five lines to a chart-of-accounts account (Setup section 10).
2. **A payment record per payslip** (paid, failed or pending), so the register has something to compare with the bank.
   * Proposed: `wfo.wfo_payslip_payment(payment_id, organization_id, payslip_id, run_id, amount, currency_code, status in ('pending','paid','failed'), paid_on, bank_reference, failure_reason, audit columns)` with a unique active row per payslip; `wfo.fn_payroll_record_payment(p_payslip_id, p_payload jsonb)`, `wfo.fn_payroll_mark_payment_failed(...)`; and a rule for when a run becomes `paid` (every payslip paid).
3. **Bank statement import for the salary account.** The existing import covers company bank accounts; the salary account has to be one of them, with its statement lines importable and reconcilable. Design only; no table is proposed because the existing `mfin.bank_statement_line` is reused.

## 7. Privileges

A new interface row, for example `MFIN_PAYROLL_RECONCILIATION` ("Reconciliation", PAGE, application 4, module 26, display order 50, `/mfin/payroll/reconciliation`, component key `mfin.payroll.reconciliation`), inserted by its own proposed file after the deploy, like file 40. **No grants are written.**

| Role | Expected on the new row | Why |
|---|---|---|
| MFIN_ADMIN | FULL_ACCESS, PUBLISH, DOWNLOAD, IMPORT, EXPORT, through the automatic admin grant (files 24 and 26) | The application's admin role; its holders get the per-screen rows |
| Organization admins | Reach it as MFIN_ADMIN holders | They hold MFIN_ADMIN in their own organization |
| ORG_ADMIN, WFO_ADMIN | Nothing | A role may hold only the screens of its own application (`admin.fn_is_valid_role_interface`) |
| PAYROLL_ADMIN | Nothing new | Decision of 2 Nov 2026; custom roles come later |
| A reviewer role | Read only, when roles are designed | Not part of this design |
