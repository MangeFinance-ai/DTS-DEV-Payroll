---
doc_id: druthion-payroll-user-guide
product: Druthion One, MFIN (Payroll), Workforce Ops (Compensation, My Payslips)
version: 2.0 (2 Nov 2026)
verified_against_commit: 6664dfc (branch payroll-prototype); earlier sections verified against 9308985
audience: payroll admins, organization admins, finance staff, HR admins, employees, testers validating the product, and the RAG assistant that answers their questions
how_to_use: each "###" heading is one question with one self-contained answer. Statements tagged [VERIFY ON SCREEN] could not be confirmed from the code and must be checked by a person looking at the screen. Questions Q33 to Q34 are the navigation map: use them to tell a user exactly where to click and what the address looks like.
---

> **READ THIS FIRST: what is live and what is not (2 Nov 2026).** Several screens in this guide exist in the code but appear in a menu only after a database file is applied and the app is deployed. Each such answer carries a tag:
> * **[LIVE]**: applied on production. This is **Pay runs** (the screen called Monthly Payroll in older answers), **Run payroll**, the single-approver rule for organization admins, and the hidden pay, bank and tax data behind them (files 27, 28, 31 to 34).
> * **[AFTER 29+30]**: Workforce > People > **Compensation**. Not applied yet.
> * **[AFTER 35-40]**: **Payroll home, Setup, Reports, Taxes and statutory**. Written and tested, not applied yet. Until then the menu does not show them.
>
> If a user says a screen is missing, check its tag first, then Q35.
>
> **Naming.** The screen called **Monthly Payroll** in the older answers (Q10 to Q18 and Q26 to Q27) is called **Pay runs** in the menu. The database's own messages still say "Monthly Payroll" (for example "You do not have APPROVE permission on Monthly Payroll."). Where an older answer says Monthly Payroll, read Pay runs.
>
> **Superseded older statements.** (1) "Someone else must approve your run": **not true for organization admins** (Q14, Q26; see Q38). (2) The logo is also uploaded in **Setup** (Q07; see Q40). (3) The register is also in **Reports** (Q16; see Q42). (4) Pay components, compensation and pay calendar are not all "SQL only" any more (Q25; see Q39 and Q40). (5) A statutory liabilities screen now exists (Q25; see Q44).

# Payroll user guide (Druthion One)

## Table of contents (every question)

Q01 What is payroll in Druthion One and who does what?
Q02 Why do I see, or not see, Payroll in the menu?
Q03 Who may run payroll, and why do organization admins have full access?
Q04 How does a payroll staff member who is not an admin get PAYROLL_ADMIN?
Q05 What are the run and payslip statuses?
Q06 What has to be set up once for a new organization?
Q07 How do I upload the organization logo?
Q08 How do payslip templates and the basic payslip work?
Q09 How are employees, compensation and deductions set up?
Q10 How do I generate the payroll for a month?
Q11 What does "employees skipped (no compensation)" mean?
Q12 How do I review totals and open or edit a payslip?
Q13 How do I add or remove a manual line on a payslip?
Q14 How do I approve payslips, and why can I not approve my own run?
Q15 How do I publish payroll?
Q16 How do I export the payroll register as CSV?
Q17 How do I cancel and regenerate a draft run?
Q18 What can no longer change after publishing, and how is a published payslip corrected?
Q19 How does an employee see a payslip (My Payslips)?
Q20 How does an employee download the PDF payslip?
Q21 Why is my payslip missing?
Q22 What does each line on a payslip mean, and what is year to date?
Q23 What is specific to India (TDS, Professional Tax, fiscal year, PF)?
Q24 What is specific to the US?
Q25 What is not built yet?
Q26 Error: "You generated this run, so someone else must approve it."
Q27 Error: no Payroll in the menu, or "You do not have ... permission on Monthly Payroll."
Q28 Error: I must change my password / "Your session requires a password change before continuing."
Q29 Error: wrong organization ("That record is not in your active organization.")
Q30 Problem: the logo is missing, or "The company logo could not be loaded."
Q31 Error: the download failed
Q32 Error: "A payroll run already exists for this organization and month." and other generate errors
Q33 Where is everything? The Payroll and Workforce navigation map (menu order, addresses, what each screen is for)
Q34 How do I move between products and how does the address decide where I am?
Q35 Why is a payroll screen missing from my menu, and who sees which screen?
Q36 Payroll home: what does it show and what do I do from it?
Q37 Run payroll: how do I check who is ready and create the month's draft?
Q38 Pay runs: can I approve my own run? (organization admins, the "same person" pill)
Q39 Compensation (Workforce): how do I set pay, a bank account and a tax profile?
Q40 Setup: the ten sections, the company logo and what is read only
Q41 Pay calendar: how do I set the cut-off and the pay date, and what does it change?
Q42 Reports: which reports exist and how do I get one as CSV or PDF?
Q43 Bank payment sheet: how do I download it and who may?
Q44 Taxes and statutory: what do the tiles, statuses and columns mean?
Q45 Rules tab: how do I add an authority and its due dates?
Q46 How do I record a payment or a filing, and how do I correct a mistake?
Q47 What does the pay ring on My payslips show?
Q48 New error messages and what to do
Q49 What is still not built (v2.0)?

---

### Q01 What is payroll in Druthion One and who does what?

**Updated in v2.0:** the whole cycle now has more screens. In MFIN, Payroll has six entries in this order: Payroll home, Run payroll, Pay runs, Taxes and statutory, Reports, Setup (Q33). Steps 1 to 3 below are done as: Run payroll creates the draft, Pay runs approves and publishes (an organization admin may approve their own run, Q38). HR sets pay, bank account and tax profile in Workforce > People > Compensation (Q39).

**Who can do this:** anyone reading this to understand the product. The product is called Druthion One; payroll lives in its finance product MFIN (screen "Monthly Payroll") and employees read their payslips in Workforce Ops (screen "My Payslips").

**Before you start:** nothing.

**Steps (the whole cycle):**
1. A payroll admin opens **Monthly Payroll** in MFIN, picks the month and presses **Generate Payroll**.
2. The payroll admin reviews the payslips and edits them while they are drafts.
3. A *different* person presses **Approve All**, then **Publish All**.
4. Employees open **My Payslips** in Workforce Ops, view the payslip and download a PDF.
5. Finance presses **Export CSV** to get the payroll register.

**What you should see:** a run for the month moves Draft, then Processing (every payslip approved), then Processed (every payslip published).

**If it does not work:** see the troubleshooting questions Q26 to Q32. Roles: payroll admin = a person holding PAYROLL_ADMIN or MFIN_ADMIN; approver = a different such person; employee = anyone with a published payslip; finance = anyone with the Export privilege.

**Also asked as:** how does payroll work here; what is the payroll process; who runs payroll; explain the payroll steps; where is payroll in Druthion One.

---

### Q02 Why do I see, or not see, Payroll in the menu?

**Updated in v2.0:** the Payroll group now holds up to six items. See Q33 for the order and Q35 for who sees which one and why a new one may be missing.

**Who can do this:** anyone signed in to Druthion One. Showing a menu entry is decided only by what the database grants you; nothing in the app can add it.

**Before you start:** sign in, open the product launcher and choose the MFIN card.

**Steps:**
1. Sign in to Druthion One. If you have more than one product, the launcher shows one card per product you may enter (for example Administrator Hub, MFIN, Workforce Ops, Druthi.ai).
2. Choose **MFIN**.
3. Look in the left menu for the Payroll group and the item **Monthly Payroll**. It sits after Documents. [VERIFY ON SCREEN: the exact label of the group heading]
4. For payslips of your own, choose **Workforce Ops** and open **My Payslips** under My Workspace.

**What you should see:** **Monthly Payroll** appears only if you hold the Monthly Payroll screen (organization admins and PAYROLL_ADMIN holders do). **My Payslips** appears for employees who hold it.

**If it does not work:** you probably do not hold the role. Ask an organization admin to assign you PAYROLL_ADMIN (see Q04). If you just got the role, sign out and sign in again. Make sure the organization shown in your profile menu is the right one. Menu entries are never "hidden by a setting" you can change yourself.

**Also asked as:** Payroll is missing from my menu; where is Monthly Payroll; why can't I see the payroll module; no Payroll option in MFIN; where do I find My Payslips.

---

### Q03 Who may run payroll, and why do organization admins have full access?

**Who can do this:** this is background for payroll admins, organization admins and approvers in Druthion One.

**Before you start:** know the two role families: MFIN_ADMIN (the MFIN administrator role) and PAYROLL_ADMIN (a separate role for payroll staff who are not admins).

**Steps (how access works):**
1. An organization admin is the head of the organization. Through the MFIN administrator role they hold every screen of their organization, including Monthly Payroll with all its privileges (create, read, update, delete, approve, publish, download, export). This is automatic for new screens, new privileges and new organizations, and nobody can reduce it.
2. The platform root role (DTS_CORE_ADMIN) is not part of this and is not given to organization admins.
3. Payroll staff who are not admins are given PAYROLL_ADMIN (Q04).
4. Whoever generates a run can never approve it. Admins are not exempt. So a new organization, which has exactly one admin, needs a second MFIN_ADMIN or PAYROLL_ADMIN person before its first run can be approved.

**What you should see:** an organization admin sees Monthly Payroll and every button on it (buttons that cannot apply to the run's state are greyed out).

**If it does not work:** if an admin does not see Payroll, the organization may not have MFIN, or the access file has not been applied yet [VERIFY ON SCREEN]. If approval is refused, see Q26.

**Also asked as:** does the organization admin have payroll access; who can approve payroll; why do I need two people for payroll; can an admin approve their own run; what is the difference between MFIN_ADMIN and PAYROLL_ADMIN.

---

### Q04 How does a payroll staff member who is not an admin get PAYROLL_ADMIN?

**Who can do this:** an organization admin (or anyone allowed to assign roles) in Administration.

**Before you start:** the person must already have a login in your organization (an employee with a login). PAYROLL_ADMIN must be enabled for your organization; it is enabled automatically for every organization that has MFIN once the access file is applied [VERIFY ON SCREEN: enabled for your organization].

**Steps:**
1. Open the product launcher and choose **Administrator Hub**.
2. Open the Access Control area and its role-assignment tab. [VERIFY ON SCREEN: exact tab and button names]
3. Select the person and the organization.
4. Choose the role **PAYROLL_ADMIN** (application MFIN) and assign it.
5. Ask the person to sign out and sign in once so their menu refreshes. Each person must sign in once after being assigned.

**What you should see:** after signing in again the person finds **Monthly Payroll** in the MFIN menu.

**If it does not work:** if PAYROLL_ADMIN is not offered, it is not enabled for your organization yet; ask the system owner. If the person is told to change their password first, see Q28. HR staff are not given payroll roles; they only see their own payslips.

**Also asked as:** how do I give someone payroll access; assign PAYROLL_ADMIN; add a payroll user; my colleague cannot see Monthly Payroll; how do I add a second approver.

---

### Q05 What are the run and payslip statuses?

**Who can do this:** anyone with Monthly Payroll or My Payslips.

**Before you start:** open Monthly Payroll for a month that has a run.

**Steps:**
1. Read the coloured badge beside the Month and Year selectors. The run status is **Draft**, **Processing**, **Processed**, or **Cancelled**. ("Paid" exists in the screen's vocabulary but nothing sets it yet.)
2. Read the **Status** column of each row. A payslip is draft, approved or published.

**What you should see:**
- **Draft:** just generated, payslips can be edited, the run can be cancelled.
- **Processing:** every payslip is approved; the run waits for publishing.
- **Processed:** every payslip is published; employees can see them; nothing can be edited.
- A payslip moves draft, then approved, then published. A run is only ever one non-cancelled run per organization per month.

**If it does not work:** if the badge does not change after an action, press Retry or reload the month. A run stuck in Processing has an approved payslip that is not published yet, or the Publish All step has not been done.

**Also asked as:** what does Processing mean; what is a draft payroll; when is payroll Processed; what are the payslip statuses; what does Paid mean.

---

### Q06 What has to be set up once for a new organization?

**Who can do this:** organization admin for the app steps; the system owner for the database steps.

**Before you start:** the organization exists, has the MFIN application, and its first admin can sign in.

**Steps (with the honest status of each):**
1. **Logo** (screen exists): Administration > Organizations > Edit > Organization Logo (Q07).
2. **Template** (no screen): an organization with no payroll template automatically prints the basic payslip. A country layout (India or US) is added by the system owner with SQL (Q08).
3. **Employees** (screen exists): Workforce Ops > Employees > New Employee. It asks for a work email and a hire date.
4. **Pay components and deductions** (no screen today): the system owner enters them by SQL (Q09).
5. **Compensation per employee** (no screen today): the system owner enters it by SQL (Q09).
6. **A second approver**: a second MFIN_ADMIN or PAYROLL_ADMIN person (Q03, Q04).

**What you should see:** when steps 3 to 6 are done, Generate Payroll produces payslips for employees who have compensation.

**If it does not work:** with no compensation at all, Generate shows "No active employee has compensation effective in that month, so there is nothing to generate."

**Also asked as:** how do I set up payroll for a new company; first-time payroll setup; what do I need before the first payroll run; onboarding payroll checklist; new organization payroll.

---

### Q07 How do I upload the organization logo?

**Updated in v2.0:** you can also upload it in **Payroll > Setup > Company and logo** [AFTER 35-40] (Q40). It is the same logo in both places. Setup shows a preview of the payslip header with the real logo.

**Who can do this:** a person with Update on Organizations in Administration (organization admins have it).

**Before you start:** a PNG, JPG or WebP file up to 5 MB. Prefer a logo cropped tight to its artwork: the payslip fits it into a box of about 40 mm by 16 mm, so a square image with large white margins prints small.

**Steps:**
1. Open **Administrator Hub**, then **Organizations**.
2. Open your organization's row and choose **Edit**.
3. In the **Organization Logo** field choose **Upload** (or **Replace**).
4. Pick the file. The preview updates.
5. Do this once for each organization (for example DTS PVT LTD and DTS LLC each upload their own).

**What you should see:** the logo appears in the field preview and in the header of the app. On payslips it appears on screen at the top of the payslip, and in the PDF at the bottom left. Replacing the file refreshes payslips at once.

**If it does not work:** "Only PNG, JPEG, WEBP images are supported." or "Images must be 5 MB or smaller." mean the file is not allowed. If the logo was uploaded but "the organization record could not be updated", refresh and try again. SVG cannot be uploaded in this field. If the payslip still shows chevrons, see Q30.

**Also asked as:** where do I add the company logo; change the logo on payslips; logo for the payslip PDF; upload company logo; which file types are allowed for the logo.

---

### Q08 How do payslip templates and the basic payslip work?

**Who can do this:** payroll admins choose a template when downloading; the system owner creates templates with SQL (there is no template editor screen).

**Before you start:** know that an organization with no payroll template still works.

**Steps:**
1. With **no template**, the payslip is the **basic payslip**: organization name, organization logo, currency, earnings, deductions and net pay, with nothing that belongs to one country (no paid-days rows, no registration number, no amount in words).
2. An organization can have payroll templates that add a country layout: an India layout (paid and loss-of-pay days, CIN, amount in words) or a US layout (title "Earnings Statement, pay period ...", EIN, no days rows).
3. When you download a PDF, the dialog lists the templates and preselects the default. With none, it says "No payslip template is set up, so the PDF will be the basic payslip: organization name, logo, currency, earnings, deductions and net pay."
4. Template header values (company name, address, registration number, footer) live in the database and are changed only by SQL.

**What you should see:** the downloaded PDF header matches the template you chose.

**If it does not work:** missing address or registration lines mean they were never supplied; they are left blank on purpose rather than guessed.

**Also asked as:** what is the basic template; why does my payslip have no CIN; how do I change the payslip header; payslip template editor; can I change the company address on the payslip.

---

### Q09 How are employees, compensation and deductions set up?

**Who can do this:** employees are created in Workforce Ops by someone allowed to create them; pay components, deductions and compensation are entered by the system owner with SQL because no screen exists.

**Before you start:** the employee must be active in the organization.

**Steps:**
1. **Employee:** Workforce Ops > Employees > **New Employee**. It requires first and last name, a work email and a hire date. There is no bulk employee import in the app.
2. **Compensation:** the system owner adds one row per component (basic, hra, transport_allowance, other_allowance, wellbeing_subsidy, bonus). To change an amount they end the old row and add a new one with an effective date.
3. **Deductions:** the system owner keeps deduction rows (for example Tax Deducted at Source as a percentage) in the component configuration.
4. The next Generate Payroll picks up whatever is effective that month.

**What you should see:** after generating, each employee who has compensation has a payslip with one earning line per component and the configured deductions.

**If it does not work:** an employee without compensation is skipped (Q11). A change made after generating shows only in a new run, or in a draft payslip after you edit it.

**Also asked as:** how do I add salary for an employee; where do I enter basic salary; how do I change the TDS rate; how do I add a new employee for payroll; pay components setup.

---

### Q10 How do I generate the payroll for a month?

**Who can do this:** a person holding Create on Monthly Payroll (payroll admins, organization admins).

**Before you start:** compensation exists for the employees (Q09) and no run exists yet for that month.

**Steps:**
1. In MFIN open **Monthly Payroll**.
2. In **Month** choose the month (for example "10 — October") and in **Year** the year.
3. Press **Generate Payroll** (it says "Working…" while it runs).
4. Read the notice that appears.

**What you should see:** a notice such as "2 payslips generated, 9 employees skipped (no compensation)", the badge **Draft**, the metrics Employees, Gross, Deductions, Net filled in, and one row per payslip with status draft.

**If it does not work:** the button is disabled if you lack Create, if a run already exists for that month (use Cancel run first if it is still a draft), or while loading. Errors: "A payroll run already exists for this organization and month." and "No active employee has compensation effective in that month, so there is nothing to generate." (see Q32).

**Also asked as:** run payroll for October; how do I start a payroll run; Generate Payroll is greyed out; create the monthly payroll; process salaries for the month.

---

### Q11 What does "employees skipped (no compensation)" mean?

**Who can do this:** anyone who generated a run.

**Before you start:** generate a run (Q10).

**Steps:**
1. After **Generate Payroll** read the notice, for example "2 payslips generated, 9 employees skipped (no compensation)".
2. The number skipped is the count of active employees of the organization who have no compensation effective in that month.
3. To include someone, ask the system owner to add their compensation, cancel the draft run (Q17) and generate again.

**What you should see:** the skipped employees have no row and no payslip. The number can rise when new employees are added without compensation (for example after six people were added to DTS PVT LTD it reads 15 instead of 9). That is expected, not an error.

**If it does not work:** the notice is stored with the run; if you did not see it, generate again after cancelling the draft. A zero-amount component never produces a line.

**Also asked as:** why were employees skipped; why is an employee missing from payroll; why only 2 payslips; what does skipped mean; how do I include a skipped employee.

---

### Q12 How do I review totals and open or edit a payslip?

**Who can do this:** a person with Read on Monthly Payroll to view; Update to edit.

**Before you start:** a run exists for the month.

**Steps:**
1. Read the four cards: **Employees**, **Gross**, **Deductions**, **Net**.
2. Use **Search employees…** or sort by clicking a column (Employee, No., Gross, Deductions, Net Pay, Status).
3. In the **Actions** column choose **Edit** (draft payslip) or **View** (approved or published).
4. The side panel shows Employee, Earnings (Component, Source, Amount), Deductions (Component, Borne by, Amount) and a Summary: Gross Earnings, Employee Deductions, Net Pay.
5. To change an amount, type in the amount box and press **Save Draft**. Totals recompute in the database.

**What you should see:** the Summary changes after saving. "Rows borne by the employer do not reduce net pay." appears when employer rows exist.

**If it does not work:** "Only a draft payslip can be edited (this one is approved)." means it is no longer a draft. "Amount must be zero or more." means a negative number. **Close** the panel to return.

**Also asked as:** how do I edit a payslip; change an amount before approval; where are the payroll totals; open an employee's payslip; review payroll before approving.

---

### Q13 How do I add or remove a manual line on a payslip?

**Who can do this:** a person with Update on Monthly Payroll, only while the payslip is draft.

**Before you start:** open the draft payslip with **Edit** (Q12).

**Steps:**
1. In the **Add a line** section choose **Line kind**: Earning or Deduction.
2. Choose the **Line type** (earning types: basic, hra, allowance, bonus, other; deduction types: pf_employee, pf_employer, pt, tds, advance, loan, other).
3. Type a **Label** and an **Amount**.
4. Press **Add line**.
5. To remove a line press **Remove** beside it. Only a manual line can be removed; automatic lines cannot.

**What you should see:** the line appears with Source "manual" and the Summary updates. A manual earning of zero still prints; an automatic earning of zero never does.

**If it does not work:** "A line needs a label." "Amount must be zero or more." "Only a manual line can be removed." "Only a draft payslip can be edited (this one is published)." Pick a valid type from the list.

**Also asked as:** add a bonus to a payslip; add a one-off deduction; remove a line from a payslip; give an employee an advance deduction; manual adjustment on payroll.

---

### Q14 How do I approve payslips, and why can I not approve my own run?

**Updated in v2.0:** an **organization admin can approve a run they generated** [LIVE]. The run then shows the label "Prepared and approved by the same person". Everyone else, including PAYROLL_ADMIN holders, still needs a second person. See Q38. The steps below are unchanged.

**Who can do this:** a person holding Approve on Monthly Payroll who is *not* the person who generated the run.

**Before you start:** the payslips are draft and any edits are saved.

**Steps:**
1. Open **Monthly Payroll** and select the month.
2. For one payslip: open it and press the approve button in the panel (it needs saved changes first). [VERIFY ON SCREEN: exact label of the per-payslip approve button]
3. For all: press **Approve All**. A dialog "Approve all payslips?" shows the count and net total; press **Approve all** (or **Back**).

**What you should see:** the notice "All draft payslips approved." and the run badge changes to **Processing**.

**If it does not work:** **Approve All** is greyed out for the person who generated the run, with the hint "You generated this run, so someone else must approve it." Sign in as another MFIN_ADMIN or PAYROLL_ADMIN person. The database enforces it for everyone, admins included. "There is no draft payslip to approve." means all are already approved.

**Also asked as:** how do I approve payroll; Approve All is disabled; why can't I approve the run I generated; who approves payroll; approve a single payslip.

---

### Q15 How do I publish payroll?

**Who can do this:** a person holding Publish on Monthly Payroll.

**Before you start:** every payslip is approved (run badge **Processing**).

**Steps:**
1. Open **Monthly Payroll** and select the month.
2. Press **Publish All**. The dialog "Publish all payslips?" says published payslips become visible to employees and can no longer be edited.
3. Press **Publish all**.
(One payslip can also be published from its panel with **Publish**.)

**What you should see:** "All approved payslips published." The badge becomes **Processed** and each row says published. Employees now see the month in My Payslips.

**If it does not work:** **Publish All** is greyed out while any payslip is still draft or none is approved. "Every payslip must be approved before the run can be published." or "Run is % and cannot be published." mean the run is not ready; approve first (Q14).

**Also asked as:** make payslips visible to employees; Publish All is disabled; release payroll; send payslips to employees; how do employees get their payslips.

---

### Q16 How do I export the payroll register as CSV?

**Updated in v2.0:** the register is also in **Payroll > Reports > Payroll register** [AFTER 35-40], with a department filter, a totals row, CSV and print to PDF (Q42). Opening the register is recorded as an export in the download log.

**Who can do this:** a person holding Export on Monthly Payroll (finance staff, organization admins).

**Before you start:** the run has payslips.

**Steps:**
1. Open **Monthly Payroll** and select the month.
2. Press **Export CSV**.
3. Open the downloaded file; its name carries the organization and month.

**What you should see:** a CSV with one row per payslip and the notice "Payroll register exported."

**If it does not work:** the button is disabled without Export or without payslips. Errors: "You do not have EXPORT permission on Monthly Payroll." and "That run has no payslips to export." Export works for any run status, including Draft.

**Also asked as:** download the payroll register; payroll report for finance; export salaries to Excel; payroll CSV; where is the payroll register.

---

### Q17 How do I cancel and regenerate a draft run?

**Who can do this:** a person holding Delete on Monthly Payroll.

**Before you start:** every payslip is still draft; nothing is approved or published.

**Steps:**
1. Open **Monthly Payroll** and select the month.
2. Press **Cancel run**. The dialog "Cancel this payroll run?" says it removes the draft payslips and the month can be generated again.
3. Press **Cancel run** in the dialog (or **Back**).
4. Fix whatever was wrong (for example compensation) and press **Generate Payroll** again.

**What you should see:** "Payroll run cancelled." and the page says "No payroll run exists yet for this month. Use Generate Payroll above."

**If it does not work:** "A run with approved or published payslips cannot be cancelled." and "Only a draft run can be cancelled (this run is processing)." mean it is too late; see Q18. The button is greyed out when any payslip is not draft.

**Also asked as:** redo the payroll; delete a payroll run; start the month again; undo Generate Payroll; I made a mistake in the draft run.

---

### Q18 What can no longer change after publishing, and how is a published payslip corrected?

**Who can do this:** this is for payroll admins who found a mistake after publishing.

**Before you start:** know that nothing in the app edits a published payslip.

**Steps:**
1. Once approved, a payslip cannot be edited; once published it is frozen (a snapshot is stored) and cannot be edited or removed from the run.
2. A run with approved or published payslips cannot be cancelled.
3. Today there is **no screen** to correct a published payslip. Ask the system owner; a published payslip is protected by a database rule, so any correction is a deliberate database operation. [VERIFY ON SCREEN: whether any correction flow has been added since]
4. Do not edit totals by hand elsewhere; the register and the employee's payslip must keep agreeing.

**What you should see:** attempts show "Only a draft payslip can be edited (this one is published)." or "A run with approved or published payslips cannot be cancelled."

**If it does not work:** if a payslip must be corrected urgently, contact the system owner with the employee, month and the correct amounts.

**Also asked as:** can I edit a published payslip; I published the wrong amount; undo publish; correct a payslip after approval; unpublish payroll.

---

### Q19 How does an employee see a payslip (My Payslips)?

**Who can do this:** any employee who holds the My Payslips screen and has a published payslip.

**Before you start:** the payroll admin has published the month (Q15) and you are in the right organization.

**Steps:**
1. Sign in and choose **Workforce Ops** in the launcher.
2. Under **My Workspace** open **My Payslips** ("Your published payslips, month by month.").
3. Use the **Year** list (default **All years**) and click a month on the left; the newest is selected automatically.
4. Read the payslip on the right.

**What you should see:** a "Published" tag, the month, your name and number, the pay period, a chart of net pay against deductions, **Net pay**, **Earnings**, **Deductions**, **Gross earnings**, **Total deductions**, the organization logo if one was uploaded, and three year-to-date cards.

**If it does not work:** "No published payslips yet. Published payslips for your employee record will appear here." means nothing is published for you (Q21). "Your payslips could not be loaded." has a Retry button. You only ever see your own payslips; managers do not see other people's pay.

**Also asked as:** where can I see my salary slip; view my payslip; how do I check my payslip online; My Payslips is empty; where is my payslip.

---

### Q20 How does an employee download the PDF payslip?

**Who can do this:** an employee who holds Download on My Payslips (or a payroll admin who holds Download on Monthly Payroll).

**Before you start:** the payslip is published.

**Steps:**
1. Open **My Payslips** and select the month (payroll admins: **Monthly Payroll**, the row's **PDF** button, or **Download PDF** in the panel).
2. Press **Download PDF**.
3. In the dialog "Download payslip" choose the **Template** (the default is preselected) or accept the basic payslip when none exists.
4. Press **Download**.

**What you should see:** a file named like Payslip-EMP-000003-2026-10.pdf, one A4 page. The dialog closes. If the logo could not be used the dialog stays open and says "Downloaded. The company logo could not be loaded, so the payslip was downloaded without it." and you press **Close**.

**If it does not work:** the button is missing without Download permission. "You do not have permission to download this payslip." or "That payslip is not published." mean you cannot download it. Each download is recorded with the template used.

**Also asked as:** download my salary slip as PDF; save payslip; print my payslip; get my payslip file; Download PDF button missing.

---

### Q21 Why is my payslip missing?

**Who can do this:** employees and payroll admins checking on a missing payslip.

**Before you start:** note the month and your employee number.

**Steps (check in this order):**
1. Is the run for that month **Processed**? Only published payslips show to employees. Ask the payroll admin to publish (Q15).
2. Did the employee have compensation that month? Otherwise they were skipped (Q11).
3. Are you in the right organization? Check the organization in your profile menu (Q29).
4. Is the filter set to a different **Year**? Choose **All years**.
5. Is the employee record linked to your login? A person without an employee record sees nothing.

**What you should see:** the month appears in the list once published.

**If it does not work:** "No published payslips yet. Published payslips for your employee record will appear here." with a correct organization and a published month means the employee record is missing or not linked; ask HR or the system owner. "That payslip is not in your active organization." means the wrong organization is selected.

**Also asked as:** my salary slip is not showing; no payslips found; payslip not available; I was not paid in the payroll; payslip for last month is missing.

---

### Q22 What does each line on a payslip mean, and what is year to date?

**Who can do this:** employees and payroll admins reading a payslip.

**Before you start:** open a published payslip (Q19).

**Steps:**
1. **Earnings** list what you earned: Basic Salary, House Rent Allowances, Transport Allowance, Other Allowances, Wellbeing Subsidy, Bonus and any manual line. An earning of zero is not printed.
2. **Deductions** list what is taken: for example Professional Tax and Tax Deducted at Source. A deduction marked "(employer)" is paid by the company and does not reduce your pay.
3. **Gross earnings** = all earnings. **Total deductions** = your deductions. **Net pay** = gross earnings minus total deductions ("Total Net Payable = Gross Earnings - Total Deductions").
4. The **year-to-date** cards add up your published payslips in the current fiscal year (for India April to March, for example "FY 2026-27"): gross, deductions and net, with the number of payslips.

**What you should see:** the numbers on screen and in the PDF are the same because both read the same published snapshot.

**If it does not work:** a figure that looks wrong is raised with the payroll admin, who can check the run only before it is published (Q18).

**Also asked as:** what is net pay; what is gross earnings; what does YTD mean; what is Tax Deducted at Source; why is Professional Tax zero.

---

### Q23 What is specific to India (TDS, Professional Tax, fiscal year, PF)?

**Who can do this:** payroll admins and employees of an India organization (currency INR).

**Before you start:** the organization has the India layout template (otherwise it prints the basic payslip).

**Steps:**
1. **TDS (Tax Deducted at Source)** is configured as a flat 18 percent of gross earnings. It is a simple configured rate, not a tax calculation; the system owner can change it (SQL) and it applies to runs generated afterwards.
2. **Professional Tax** prints as 0.00 on purpose until a slab is supplied.
3. The **fiscal year** for year to date runs April to March.
4. **PF** is not applied; there is no provident fund calculation.
5. Amounts use the rupee sign and Indian grouping; the India layout shows Paid Days, LOP Days and the amount in words ending "Only". Paid days currently come from the run's period and are not reduced by leave without pay.

**What you should see:** for 18,000 gross: Tax Deducted at Source 3,240.00, net 14,760.00.

**If it does not work:** a header without CIN or address means those template values were not supplied yet (Q08).

**Also asked as:** how is TDS calculated; why is TDS 18 percent; Professional Tax is zero; does payroll include PF; what is the India financial year.

---

### Q24 What is specific to the US?

**Who can do this:** payroll admins and employees of a US organization (currency USD).

**Before you start:** the organization has the US layout template, or it prints the basic payslip.

**Steps:**
1. The US payslip title reads "Earnings Statement, pay period MM/DD/YYYY to MM/DD/YYYY".
2. Amounts are in dollars with US grouping.
3. There are no Paid Days or LOP rows and no amount in words, and no CIN, PT or PF.
4. The registration line shows EIN only after the organization's EIN is supplied; for DTS LLC the address and EIN are blank on purpose until they are provided.
5. There is no US tax-rate seed and no US tax engine; deductions come from whatever rows the system owner configured.

**What you should see:** a clean one-page statement with the organization name, logo, earnings, deductions and net pay.

**If it does not work:** if the header has no address or EIN, they have not been supplied; ask the system owner to add them once available.

**Also asked as:** US payslip format; how does payroll work for DTS LLC; earnings statement; is there an EIN on the payslip; US payroll taxes.

---

### Q25 What is not built yet?

**Updated in v2.0:** items 4 and 8 are partly built. Pay, bank account and tax profile have a Compensation screen (Q39), the pay calendar has a Setup section (Q41), and Taxes and statutory exists as a tracker (Q44). Pay components and tax rates are still changed only by the reviewer. The authoritative list is Q49.

**Who can do this:** anyone asking whether a feature exists.

**Before you start:** nothing.

**Steps (read the list):**
1. A **Paid** status, a bank payment file, and posting payroll to the general ledger.
2. Leave-without-pay days feeding paid days.
3. A **template editor** screen; template headers are SQL only.
4. Screens for **pay components**, **employee compensation** and **pay calendar**; they are SQL only today.
5. Professional Tax slabs, PF, US tax rates and a US seed.
6. A bulk employee import.
7. Correcting a published payslip inside the app.
8. A statutory liabilities screen.

**What you should see:** none of these has a menu item. Do not expect one.

**If it does not work:** if you need one of them, tell the system owner; it is on the roadmap list, not forgotten.

**Also asked as:** can payroll pay employees; is there a bank file; does payroll post to accounting; where is the template editor; is there a payroll calendar.

---

### Q26 Error: "You generated this run, so someone else must approve it."

**Updated in v2.0:** organization admins no longer see this on their own run [LIVE]. If you are an organization admin and still see it, file 33 may not be applied on this database, or you are not an ORG_ADMIN of this organization (Q38).

**Who can do this:** the generator cannot; a different payroll admin can.

**Before you start:** identify who generated the run; a second person with Approve is needed.

**Steps:**
1. Sign out.
2. Sign in as another person who holds MFIN_ADMIN or PAYROLL_ADMIN in the same organization.
3. Open **Monthly Payroll** and the month.
4. Press **Approve All**, then **Approve all** in the dialog.

**What you should see:** "All draft payslips approved." and the badge **Processing**.

**If it does not work:** if there is no second person, an organization admin must assign PAYROLL_ADMIN to someone (Q04); a one-person company needs a second user. The rule applies to administrators too and cannot be switched off.

**Also asked as:** why can't I approve payroll; approval blocked; the approve button is greyed out; I am the only admin; how do I approve my own payroll.

---

### Q27 Error: no Payroll in the menu, or "You do not have ... permission on Monthly Payroll."

**Who can do this:** the user checks; an organization admin fixes.

**Before you start:** note which button you pressed and the exact permission named (READ, UPDATE, CREATE, APPROVE, PUBLISH, DELETE or EXPORT).

**Steps:**
1. Check you are in MFIN and the right organization.
2. If Monthly Payroll is missing, ask an organization admin to assign PAYROLL_ADMIN (Q04).
3. If it shows but a button is greyed out or refused, the message names the missing permission, for example "You do not have APPROVE permission on Monthly Payroll."
4. After any change, sign out and in once.

**What you should see:** the menu item and the buttons you are allowed to use.

**If it does not work:** other messages: "You do not have READ permission on Monthly Payroll." means you cannot open the screen; "You do not have UPDATE permission on Monthly Payroll." means no editing. Employees with My Payslips only see their own payslips; that is correct.

**Also asked as:** access denied payroll; I cannot open Monthly Payroll; permission error on payroll; no payroll tab; missing payroll rights.

---

### Q28 Error: I must change my password / "Your session requires a password change before continuing."

**Who can do this:** the person who was given a temporary password.

**Before you start:** the temporary password the administrator gave you.

**Steps:**
1. Sign in with the temporary password.
2. The screen says "An administrator set a temporary password for your account. Choose your own to continue -- nothing else is available until you do."
3. Choose a new password and confirm.
4. Sign in again if asked.

**What you should see:** the launcher and your menus, including Payroll or My Payslips if you hold them.

**If it does not work:** until you change it, every payroll action fails with "Your session requires a password change before continuing." The same happens to a newly assigned payroll user: each person signs in once and changes the temporary password before payroll works.

**Also asked as:** payroll says change password; temporary password; first login payroll; new payroll user cannot do anything; forced password change.

---

### Q29 Error: wrong organization ("That record is not in your active organization.")

**Who can do this:** any user who belongs to more than one organization.

**Before you start:** know which organization the payroll or payslip belongs to.

**Steps:**
1. Open your profile menu (bottom left or top right of the app).
2. Check the organization shown as current.
3. Choose the right organization from the organization list.
4. Open Monthly Payroll or My Payslips again.

**What you should see:** the runs or payslips of that organization.

**If it does not work:** "That record is not in your active organization.", "That run is not in your active organization." and "That payslip is not in your active organization." all mean the same: the record belongs to another organization. "No active organization." on the Monthly Payroll screen means your session has none selected. Payroll is always limited to one organization at a time.

**Also asked as:** payroll shows another company; I cannot see my organization's payroll; switch organization; not in your active organization; wrong company payslip.

---

### Q30 Problem: the logo is missing, or "The company logo could not be loaded."

**Who can do this:** an organization admin for the upload; anyone for the check.

**Before you start:** know the organization.

**Steps:**
1. Check the logo exists: Administration > Organizations > Edit > **Organization Logo** shows a preview (Q07).
2. If not, **Upload** it.
3. The payslip uses the template's own logo if the template has one, otherwise the organization's logo, otherwise it draws three blue chevrons.
4. Reload My Payslips or download again; replacing a logo refreshes payslips.
5. SVG or WebP files stored directly are redrawn as PNG; a file that is not an image or cannot be read is ignored.

**What you should see:** the logo at the top of the payslip on screen and at the bottom left of the PDF.

**If it does not work:** a logo that cannot be fetched or decoded never stops the download: the PDF is saved without it and the dialog says "Downloaded. The company logo could not be loaded, so the payslip was downloaded without it." Re-upload a PNG or JPG. A square logo with wide white margins looks small; crop it.

**Also asked as:** logo not showing on payslip; chevrons instead of my logo; company logo missing from PDF; payslip downloaded without logo; wrong logo on payslip.

---

### Q31 Error: the download failed

**Who can do this:** the person who pressed Download.

**Before you start:** note the message in the red box.

**Steps:**
1. Read the message: "Could not download the payslip." is the general failure; "You do not have permission to download this payslip." means you lack Download or it is not yours; "That payslip is not published." means it cannot be downloaded yet; "Could not load the payslip templates." means the template list failed.
2. Press **Download** again after a moment.
3. Check your internet connection and that your browser allows downloads from this site.
4. If only the logo is the problem you still get the file (Q30).

**What you should see:** a PDF file saved to your downloads.

**If it does not work:** open the payslip on screen first; if that fails too, the error tells you why (organization, permission, password change). If everything else is right, send the exact message and the month to the system owner. Employees cannot download other people's payslips.

**Also asked as:** PDF will not download; Download PDF does nothing; could not download the payslip; payslip PDF error; download button gives an error.

---

### Q32 Error: "A payroll run already exists for this organization and month." and other generate errors

**Who can do this:** the payroll admin who pressed Generate Payroll.

**Before you start:** note the exact message.

**Steps:**
1. "A payroll run already exists for this organization and month." means that month already has a run. Open it. If it is still draft and wrong, **Cancel run** (Q17), then generate again.
2. "No active employee has compensation effective in that month, so there is nothing to generate." means nobody has compensation for the month; ask the system owner (Q09).
3. "p_payroll_month must be the first day of a calendar month." should not appear from the screen; reload and pick the month in the lists.
4. "You do not have CREATE permission on Monthly Payroll." means you lack the Create privilege (Q27).
5. "Could not generate the payroll run." is the general failure; press **Generate Payroll** again.

**What you should see:** after fixing the cause, the notice "N payslips generated, M employees skipped (no compensation)".

**If it does not work:** if a month shows no run but Generate says one exists, a cancelled run is not counted; reload the page, and confirm the organization (Q29).

**Also asked as:** Generate Payroll error; cannot generate payroll; payroll run already exists; nothing to generate; payroll month error.

---

---

### Q33 Where is everything? The Payroll and Workforce navigation map (menu order, addresses, what each screen is for)

**Who can do this:** anyone. What each person sees depends on their roles (Q35).

**Before you start:** sign in. The address in the browser decides the product: `/mfin/...` is MFIN (ManageFinance), `/wfo/...` is Workforce, `/admin/...` is Administration, `/` is the product launcher (Q34).

**The ManageFinance Payroll menu, in order** (menu group Payroll, inside MFIN):

| # | Menu label | Address | What it is for | Tag |
|---|---|---|---|---|
| 1 | Payroll home | `/mfin/payroll` | The page an organization admin lands on: what to do next, this month's run, last approved payroll, trend, to-do list | [AFTER 35-40] |
| 2 | Run payroll | `/mfin/payroll/run` | Five-step wizard: pick the month, see who is ready, create the draft run, review totals | [LIVE] |
| 3 | Pay runs | `/mfin/payroll/monthly` | Review, edit, approve, publish and cancel the monthly run (older name: Monthly Payroll) | [LIVE] |
| 4 | Taxes and statutory | `/mfin/payroll/statutory` | What is owed to each authority, payments, filings, and the Rules tab | [AFTER 35-40] |
| 5 | Reports | `/mfin/payroll/reports` | Fifteen report cards, nine available; CSV and print to PDF; bank payment sheet | [AFTER 35-40] |
| 6 | Setup | `/mfin/payroll/setup` | Ten sections; edit the company logo and the pay calendar; the rest read only | [AFTER 35-40] |

**Workforce** (product Workforce, address starts `/wfo`):

| Where | Address | What it is for | Tag |
|---|---|---|---|
| People > Compensation | `/wfo/people/compensation` | HR sets each person's pay, bank account and tax profile | [AFTER 29+30] |
| My Workspace > My Payslips | `/wfo/payslips` | An employee reads and downloads their published payslips | [LIVE] |
| Employees list, row icon "Compensation for NAME" | the Employees page | Opens Compensation for that person; shown only with READ on Compensation | [AFTER 29+30] |

**Administration:** Administrator Hub > Organizations is where an organization record (including the logo) is edited (`/admin/...`). Access Control assigns roles.

**Where do I land?** Opening MFIN (`/mfin`) takes you to the first page you may open in the first non-Administration module. For a user who only holds Payroll, that becomes Payroll home once it exists.

**What you should see:** only the entries you hold. Nothing is hardcoded: an entry appears only because a database row exists and a role grants it to you.

**If it does not work:** Q35.

**Also asked as:** where is payroll; list the payroll screens; what is the payroll menu order; what is the address of Run payroll; where do I set an employee's salary; where do I find reports; where is Setup; what is Pay runs; where did Monthly Payroll go; where do I find Taxes and statutory.

---

### Q34 How do I move between products and how does the address decide where I am?

**Who can do this:** anyone who may enter more than one product.

**Before you start:** sign in.

**Steps:**
1. Open the user menu (your name) and choose **Switch application**. This returns you to the launcher (`/`), with no sign-out.
2. Choose a product card: MFIN (ManageFinance), Workforce, Administrator Hub. A card appears only if you may enter that product.
3. To jump straight to a screen, use its address (Q33). If you lack the screen you see "no access", not "page not found", for a Payroll address you may not open.

**What you should see:** the address starts with the product: `/mfin`, `/wfo` or `/admin`. There is no saved "current app"; the address is the current app, and signing out clears it.

**If it does not work:** if "Switch application" is missing you can enter only one product. If a card is missing, you hold no screen in that product (Q35).

**Also asked as:** how do I go from MFIN to Workforce; switch application; how do I get back to the launcher; why does the address start with /mfin; I only see one product.

---

### Q35 Why is a payroll screen missing from my menu, and who sees which screen?

**Who can do this:** anyone troubleshooting access. Only an administrator can change who holds what.

**Before you start:** know which screen is missing (Q33) and which organization is active (profile menu).

**Who sees what:**

| Screen | Organization admins | PAYROLL_ADMIN | HR admin (HRADMIN) | HR manager (HRMANAGER) | Employee |
|---|---|---|---|---|---|
| Run payroll, Pay runs | Yes, through MFIN_ADMIN | Pay runs yes; Run payroll no unless granted | No | No | No |
| Payroll home, Taxes and statutory, Reports, Setup | Yes, through MFIN_ADMIN, once file 40 is applied | Nothing new | No | No | No |
| Compensation | Yes, through WFO_ADMIN (edit) once files 29 and 30 are applied | No | Edits pay, bank, tax | Views only | No (own pay is never editable by the person) |
| My Payslips | If they have a published payslip | If employee | If employee | If employee | Yes |

**Steps to diagnose:**
1. Is the screen tagged [AFTER ...] in Q33? Then it appears only once its database file is applied **and** the app is deployed. File 40 adds the four new MFIN entries **after** the deploy. Ask the owner whether it has been applied.
2. Is the right organization active? Switch organization and look again.
3. Do you hold the role? Organization admins hold MFIN_ADMIN in their own organization. Others are assigned roles by an administrator (Q04). After a role change, sign out and in.
4. Remember a role may hold only screens of its own application, so ORG_ADMIN and WFO_ADMIN do not show ManageFinance rows by themselves; organization admins see MFIN screens because they also hold MFIN_ADMIN.

**What you should see:** after the file and the deploy, an organization admin sees all six Payroll entries.

**If it does not work:** never widen access in the app; an administrator must change a grant. PAYROLL_ADMIN deliberately gets no new screens yet; custom roles come later.

**Also asked as:** why don't I see Reports; Setup is missing; Payroll home missing; my HR admin cannot open Compensation; who can open Taxes and statutory; where is Run payroll for the payroll admin.

---

### Q36 Payroll home: what does it show and what do I do from it? [AFTER 35-40]

**Who can do this:** anyone holding Payroll home (organization admins).

**Before you start:** open **Payroll > Payroll home** (`/mfin/payroll`).

**Steps (read the page top to bottom):**
1. The button at the top right is **the next thing to do**: add pay in Workforce, Start the month's run, Continue the month's draft, or publish an approved run on Pay runs.
2. Four tiles: **Total payroll cost** (gross plus employer contributions of the latest approved run), **Employees paid**, **Average net pay**, **Next payroll run** (month, whether a draft exists, the pay date once Setup has one). With no approved run they show a dash.
3. **Pay trend by month** (bars of net pay per approved run, newest on the right) and **Pay by component** (a ring: net pay, taxes and statutory, other deductions). With no approved run both say "No approved runs yet". Each has a text table for screen readers.
4. **Pending approvals and exceptions**: runs waiting for approval or publishing, people skipped because they have no pay, people missing a bank account or tax profile.
5. **How a payroll month works**: five steps with "You are here" computed from the real run.
6. **Upcoming payroll**, **To do before you run**, **Last payroll**, **Pay calendar** (next five months) and **Quick links** to the other Payroll screens you may open.
7. "Open in Workforce" buttons appear only if you may enter Workforce; they open People > Compensation when you may read it, otherwise the Workforce home.

**What you should see:** a draft is **never** counted in the tiles, the trend or the ring. Every button only navigates; nothing is created or changed from this page.

**If it does not work:** an error with **Retry** means the data could not be read (it is never shown as an empty page). "Pay date not set" means no pay calendar is saved (Q41). If the page is missing, Q35.

**Also asked as:** what is on the payroll dashboard; why are the tiles empty; why is the November draft not counted; what does You are here mean; where do I see the payroll trend.

---

### Q37 Run payroll: how do I check who is ready and create the month's draft? [LIVE]

**Who can do this:** a person holding Run payroll (organization admins). Creating the draft needs Create on Pay runs.

**Before you start:** HR has set pay for the people who should be paid (Q39). Open **Payroll > Run payroll** (`/mfin/payroll/run`).

**Steps:**
1. **Step 1, Period:** choose month and year. The currency is the organization's own. If a run already exists, the page says so and this wizard continues it; it never makes a second run for the month.
2. **Step 2, People:** the table lists everyone who will be in the run. Under **Skipped** are people with no pay set; the hint tells you to ask HR in Workforce. Missing bank account or tax profile are warnings and do not stop the run.
3. **Step 3, Totals:** press **Create draft run** (the only action that writes). Then you see gross, deductions, net pay, employer cost, the amounts owed to authorities and a ledger preview marked "Nothing is posted today". A note says the tax uses the rate set up in Setup and must be confirmed with your accountant.
4. **Step 4, Review and approve:** tick the two confirmations, then **Go to Pay runs to approve**. Approval happens on Pay runs.
5. **Step 5, Next steps:** what happens after approval and publishing.

**What you should see:** an existing draft opens at step 3; a processing or processed run opens at step 5. Moving between steps creates nothing.

**If it does not work:** "No one has pay set" disables the button; fix pay in Workforce. "A run already exists for this month. Opening it." means someone created it first. See Q32 for generate errors.

**Also asked as:** how do I start payroll; create the monthly draft; who will be skipped; why can't I create the draft; the wizard opened at step 3.

---

### Q38 Pay runs: can I approve my own run? (organization admins, the "same person" pill) [LIVE]

**Who can do this:** an **organization admin (ORG_ADMIN) of the run's organization** may approve a run they generated. Anyone else with Approve still needs a second person.

**Before you start:** open **Payroll > Pay runs** and select the month. Never approve or publish a test month on production.

**Steps:**
1. Press **Approve All**, then confirm.
2. After approval the run shows the pill **Prepared and approved by the same person** when one person did both.
3. Press **Publish All** to make payslips visible to employees.

**What you should see:** "All draft payslips approved." and status **Processing**; after publishing, **Processed**. An approved run can never be cancelled.

**If it does not work:** if you are not an organization admin and you generated the run, the database says "You generated this run, so someone else must approve it." Ask another admin (Q26). The Pay runs screen no longer blocks the button itself; the database decides and its message is shown. Each greyed button gives its reason.

**Also asked as:** can an organization admin approve their own payroll; one person company approval; what does Prepared and approved by the same person mean; is the second approver rule removed.

---

### Q39 Compensation (Workforce): how do I set pay, a bank account and a tax profile? [AFTER 29+30]

**Who can do this:** HR admins (HRADMIN) and organization admins (as WFO_ADMIN holders) edit; HR managers view only. **Nobody can change their own** pay, bank account or tax profile.

**Before you start:** open **Workforce > People > Compensation** (`/wfo/people/compensation`), or the row icon "Compensation for NAME" on the Employees page.

**Steps:**
1. Find a person in the left list (filter or search). Each shows **Ready**, **No pay** or what is missing.
2. Tab **Pay**: current monthly pay by component. Press to add or change: choose the **Effective from** date and a **Reason**, enter the amounts, **Save new pay**. A change never overwrites old pay; it starts on the date you choose, and **Pay history** keeps the earlier rows.
3. Tab **Bank account**: account holder, bank, branch, IFSC, account number and confirm account number, then **Save bank account**. After saving, only the **last 4 digits** are ever shown.
4. Tab **Tax profile**: PAN and regime (old or new), then save. Only the last 4 characters of the PAN are shown afterwards.

**What you should see:** the person's status turns **Ready to pay** when pay, bank account and tax profile all exist.

**If it does not work:** "You cannot change your own pay details. Ask another HR admin or organization admin." means you are editing your own record. An invalid IFSC or PAN is refused with a plain message. Tabs you may not read are not shown. If the page is missing, Q35.

**Also asked as:** how do I add salary for an employee; where do I enter bank details; why is someone skipped from payroll; why can't I edit my own salary; change pay from a date; what does Ready to pay mean.

---

### Q40 Setup: the ten sections, the company logo and what is read only [AFTER 35-40]

**Who can do this:** anyone holding Setup can read it; editing needs Update on Organizations (logo) and Create or Update on Setup (calendar). Organization admins have both.

**Before you start:** open **Payroll > Setup** (`/mfin/payroll/setup`). The progress bar counts sections that can be done or not done.

**The ten sections:**
1. **Company and logo**: **editable**. If a logo exists it is shown with **Replace**; if not, an **Upload** field. After upload the payslip header preview refreshes with the real logo and company name. Same uploader, bucket and file rules as Administration > Organizations (PNG, JPG or WebP up to 5 MB). Without Update on Organizations it is read only: "Ask an organization admin to add the logo." The address is shown but not edited here.
2. **Payslip template**: read only. Shows the template in use and its header text, or "The basic payslip is used when none is set". A changed header is a controlled change made by your reviewer.
3. **Pay components**: read only list of the configured earnings and deductions.
4. **Pay calendar**: **editable** (Q41).
5. **Pay groups**: read only: all employees are one group.
6. **Statutory registrations**: recorded in Taxes and statutory (link).
7. **Tax rules**: read only, with the badge **Not confirmed by your accountant**. Changing a rate is a controlled change made by your reviewer, not on this screen.
8. **Salary bank account**: Later.
9. **Approvals and roles**: an organization admin approves; a second approver and custom roles can be added later.
10. **Ledger accounts**: Later.

**What you should see:** sections that are not editable have no Save button.

**If it does not work:** if the company details cannot be read, only section 1 shows an error with Retry. If the logo uploaded but "the company record could not be updated", nothing changed; try again. If the payslip still shows no logo, Q30.

**Also asked as:** where do I upload the logo; how do I change the payslip header; which sections are editable; why is the tax rate not editable; what does Not confirmed by your accountant mean; setup progress bar.

---

### Q41 Pay calendar: how do I set the cut-off and the pay date, and what does it change? [AFTER 35-40]

**Who can do this:** Create (first save) or Update (later saves) on Setup.

**Before you start:** open **Payroll > Setup**, section **4 Pay calendar**.

**Steps:**
1. **Pay date**: choose **A fixed day of the month**, **The last day of the month**, or **The last working day (Monday to Friday)**.
2. For a fixed day, enter **Pay day** from 1 to 28. It is required for a fixed day.
3. Optionally enter **Cut-off day** (1 to 28) and **Reminder days** (0 to 30).
4. Press **Save pay calendar**. The **Next five periods** table updates with the cut-off and pay dates.

**What you should see:** "Pay calendar saved." Reloading keeps it. Payroll home then shows the pay date and uses these periods.

**If it does not work:** a fixed day with no day is refused: "Enter a pay day from 1 to 28." A cut-off of 0 or 29 is refused. With no calendar saved, the table says it uses the calendar-month rule with no cut-off and no pay date.

**What it does not do:** payroll still runs by calendar month. The pay date is **not** printed on payslips and does not change how a run is generated. There is **no holiday calendar**, so a public holiday on the last working day is not skipped.

**Also asked as:** how do I set the pay date; salary on the last working day; cut-off day for payroll inputs; why is the pay date not on the payslip; fixed day refused.

---

### Q42 Reports: which reports exist and how do I get one as CSV or PDF? [AFTER 35-40]

**Who can do this:** Read on Reports. CSV needs Export on Reports. Organization admins have both.

**Before you start:** open **Payroll > Reports** (`/mfin/payroll/reports`). Pick the **Run** at the top.

**The fifteen cards** (nine available, tagged First release; six tagged Later):

| Available | What it shows |
|---|---|
| Payroll register | Every person for the run, gross, tax, deductions, net, status; totals row; **Department** filter; a cost-by-department table underneath |
| Variance to last run | Net pay change per person against the previous non-cancelled run; flags above a threshold (default 10 percent) and people new or missing; with one run it says **Needs a second run** |
| Payslip status | Draft, approved or published per person, and how many times the payslip was **downloaded** (nothing records an "open") |
| Deduction summary | Each deduction type, people, total, statutory or not, borne by; plus a **Tax summary** (income tax and provident fund) |
| Run audit trail | Who created, approved and published the run and when; flag "Prepared and approved by the same person"; a cancelled run shows its status and last-updated date |
| Bank payment sheet | Q43 |
| Statutory liabilities | Amounts due to each authority (the same data as Taxes and statutory) |
| Pay history by person | Every effective-dated pay change with reason and who changed it |
| Missing details | People who cannot be paid yet and what is missing |

Later (no action): Employer cost by department (card; the table sits under the register), Provident fund return data, TDS summary by quarter, Professional tax summary, Year-end tax certificates, Joiners and leavers.

**Steps:** open a card, optionally filter, then **Download CSV** or **Print or save as PDF**.

**What you should see:** a table with a totals row. The CSV file name carries the organization and run month. In the CSV, text that starts with = + - or @ is prefixed with an apostrophe so a spreadsheet does not run it. Print produces only the report (no menus).

**If it does not work:** "No run yet" means nothing has been created. Without Export the CSV button is disabled and says why. Each failed load shows its own error with Retry. The PDF is the browser's print dialog; a server-made PDF is a later change.

**Also asked as:** how do I download the register; variance report; who downloaded payslips; deduction totals for the accountant; why is variance empty; print payroll to PDF; is there a report of missing bank accounts.

---

### Q43 Bank payment sheet: how do I download it and who may? [AFTER 35-40]

**Who can do this:** a person holding **Read, Download and Export** on Reports **and** an active **ORG_ADMIN or finance admin (FINAD)** role in the organization.

**Before you start:** the run must be **approved** (Processing or Processed). A draft or cancelled run is refused.

**Steps:**
1. Open **Reports**, choose the run, open **Bank payment sheet**.
2. Press **Download bank sheet (CSV)**.

**What you should see:** a CSV with name, bank, branch, IFSC, **full account number**, net pay and a note. People with no bank account appear as **Missing bank account**, not dropped. The screen shows only a count ("Downloaded 3 rows. 1 person has no bank account"); account numbers are never shown on screen.

**If it does not work:** the button is disabled with its reason for a draft run or missing permissions. "Only an organization admin or a finance admin can see full account numbers." means you lack the role. "Too many bank sheet downloads. Wait a few minutes and try again." means more than 20 in 10 minutes.

**Audit:** every download writes one audit row (who, which run, when) before the file is built. The audit row never holds an account number.

**Also asked as:** bank file for salary; account numbers for payment upload; why is the bank sheet disabled; who downloaded the bank sheet; Missing bank account row.

---

### Q44 Taxes and statutory: what do the tiles, statuses and columns mean? [AFTER 35-40]

**Who can do this:** Read on Taxes and statutory. Actions need Update; the payment sheet needs Export.

**Before you start:** open **Payroll > Taxes and statutory** (`/mfin/payroll/statutory`). Two tabs: **Obligations** and **Rules**.

**What it shows:** one row for each **approved** run and authority, taken from the run's real deduction lines (a line counts when its statutory code is listed for that authority). Employee-borne and employer-borne amounts are separate. Drafts and cancelled runs are never counted; a line says how many drafts exist.

**Tiles:** **Owed and unpaid**; **Due in the next 10 days**; **Filed this year**.

**Status values:** **Paid** (recorded payments reach the amount owed), **Due date not set** (the authority has no due-date rule; link to Rules), **Overdue**, **Due soon** (within 10 days), **Upcoming**. A voided payment does not count; it stays visible, struck through, with its reason. **Filed** shows the acknowledgement number.

**What you should see:** with no authority: "Add your first authority in Rules. Your accountant tells you which apply." With authorities but nothing approved: "Nothing is owed yet". The line "Amounts follow the tax method set up in Setup, which has not been confirmed yet" shows while the tax rate is unconfirmed.

**Limits:** year-end certificates are Later; a US organization sees **Later** until US payroll rules and a sample payslip are provided; nothing is posted to the ledger.

**If it does not work:** Q35, Q48.

**Also asked as:** what do we owe in tax; why does it say Due date not set; why is nothing listed; what does Overdue mean; is the TDS paid; why is a draft not counted.

---

### Q45 Rules tab: how do I add an authority and its due dates? [AFTER 35-40]

**Who can do this:** Create to add, Update to edit or deactivate. Without them the tab is read only.

**Before you start:** get from your accountant: the authority's name, the statutory codes that appear on payslip deduction lines, the payment due day and whether it falls in the pay month or the next, and the return rule. **Nothing is pre-filled** and no rate or date is proposed by the system.

**Steps:**
1. Open **Taxes and statutory > Rules** and press **Add authority**.
2. Enter **Name**. Enter **Statutory codes** separated by commas (a code may belong to one active authority only).
3. Enter **Payment due day** (1 to 31, capped to the month's last day) and **Payment due in** (the pay month, or the next month). Leave empty for no due date.
4. Optionally set **Return frequency**, **Return due day** and month, **Registration label** and **Registration number** (not secret).
5. **Save authority**. Use **Edit** to change it, **Deactivate** to stop it appearing (it is never deleted).

**What you should see:** the authority in the list with its rules in words, for example "Pay by day 7 of the next month."

**If it does not work:** "An authority named ... already exists." or "A statutory code is already assigned to ..." (duplicate). A due day above 31 is refused.

**Also asked as:** how do I set the PT due date; add the tax office; map TDS to an authority; where do I enter the accountant's answers; deactivate an authority.

---

### Q46 How do I record a payment or a filing, and how do I correct a mistake? [AFTER 35-40]

**Who can do this:** Update on Taxes and statutory.

**Before you start:** the run must be **approved**: "Payments can only be recorded for an approved run".

**Steps:**
1. On the **Obligations** tab press **Mark paid** on the row. Enter **Date paid**, **Amount** (defaults to what is still owed), **Challan or reference number** (required) and an optional bank account note. **Save**. Several payments per obligation are allowed.
2. Press **Mark filed**. Enter the period the return covers (defaults to the month), **Date filed** and **Acknowledgement number** (required). **Save**. The row then shows **Filed**.
3. To correct a mistake press **Void** next to the payment or the filing, give a **reason** (required) and confirm. The entry is **kept**, marked voided with the reason; the obligation returns to unpaid or not filed.
4. **Payment sheet** (needs Export) downloads one authority's obligations and payments as CSV. It holds no personal data.

**What you should see:** "Payment recorded.", "Filing recorded." or "Entry voided. It is kept with its reason."

**If it does not work:** missing date, amount or reference is refused before saving. "Give a reason for voiding this entry." Voiding twice is refused. Without Update the action buttons are absent; without Export the payment sheet is absent with the reason shown.

**Also asked as:** mark TDS as paid; record a challan; I entered the wrong challan; void a payment; mark return filed; download payment sheet.

---

### Q47 What does the pay ring on My payslips show? [LIVE once app deployed]

**Who can do this:** an employee with a published payslip.

**Steps:** open **Workforce > My Workspace > My Payslips**, select a month.

**What you should see:** a ring with three parts: **net pay**, **taxes and statutory** and **other deductions**, built from the payslip's own lines. With no payslips the page says "No payslips yet. They appear here after payroll publishes them."

**Also asked as:** what is the circle on my payslip; why no payslips; what do the colours mean.

---

### Q48 New error messages and what to do

| Message (or situation) | Where | What it means and what to do |
|---|---|---|
| "You cannot change your own pay details. Ask another HR admin or organization admin." | Compensation | Nobody edits their own pay, bank account or tax profile |
| "Needs a second run" | Reports > Variance | Only one run exists; variance compares two |
| "No run yet" | Reports | No run has been created |
| "Enter a pay day from 1 to 28." / "The cut-off day must be from 1 to 28, or empty." | Setup > Pay calendar | Fix the number |
| "Choose how the pay date is set..." | Setup | Pick a pay date rule |
| "Payments can only be recorded for an approved run" | Taxes and statutory | Approve the run first |
| "Enter the challan or reference number." | Taxes and statutory | Reference is required |
| "Give a reason for voiding this entry." | Taxes and statutory | Void needs a reason |
| "A statutory code is already assigned to X..." | Rules | One code, one authority |
| "Due date not set" | Taxes and statutory | Set the authority's payment due day in Rules |
| "Only an organization admin or a finance admin can see full account numbers." | Bank sheet | Needs ORG_ADMIN or FINAD |
| "The bank sheet is only available for an approved run." | Bank sheet | Approve the run |
| "Too many bank sheet downloads. Wait a few minutes and try again." | Bank sheet | 20 per 10 minutes |
| "You do not have READ permission on Payroll reports." (or Taxes and statutory, Payroll setup) | Any new screen | You lack that screen's grant (Q35) |
| "That record is not in your active organization." | Any | Switch to the right organization (Q29) |
| "Your session requires a password change before continuing." | Any | Q28 |

An error with **Retry** means the data could not be read; it is never shown as an empty result.

---

### Q49 What is still not built (v2.0)?

**Not built:** posting payroll to the ledger; salary payment records and a **Paid** status (nothing sets a run to paid); notifications and approver assignment; year-end tax certificates; US payroll taxes (Taxes and statutory shows Later for a USD organization); a server-made PDF (print dialog only); a holiday calendar; editing the company address; pay groups; a second approver and custom roles; requests of any kind (leave, pay change) which will come through one future request portal; reconciliation of payroll against bank and ledger (design only, `docs/payroll-prototype/RECONCILIATION-DESIGN.md`).

**Built but gated:** see the tags at the top of this guide and Q35.

**Also asked as:** can payroll pay salaries; does it post to accounting; is there a request portal; can employees request a pay change; does it file returns.

---

## Validation checklist for end users

| Step | Where to click | Expected result | Pass or Fail | Notes |
|---|---|---|---|---|
| 1 | Sign in as the payroll admin (PAYROLL_ADMIN or an org admin), choose MFIN, open Monthly Payroll | The screen "Monthly Payroll" opens | | Menu group label is [VERIFY ON SCREEN] |
| 2 | Pick the month, press Generate Payroll | Notice like "2 payslips generated, N employees skipped (no compensation)"; badge Draft | | October 2026 for DTS PVT LTD: gross 28,000, deductions 5,040, net 22,960 |
| 3 | Click Edit on a payslip, change an amount, Save Draft | Summary recomputes | | Udaya: transport 6,000 to 6,500 gives gross 18,500, TDS 3,330, net 15,170 |
| 4 | Add a manual line, then remove it | Line appears with source manual, then disappears | | |
| 5 | Same person presses Approve All | Button greyed out with "You generated this run, so someone else must approve it." | | |
| 6 | Sign in as a second admin, Approve All, confirm | "All draft payslips approved."; badge Processing | | |
| 7 | Publish All, confirm | "All approved payslips published."; badge Processed | | |
| 8 | Export CSV | File downloads; "Payroll register exported." | | |
| 9 | Try Cancel run now | Greyed out or refused | | |
| 10 | Sign in as an employee, Workforce Ops, My Workspace, My Payslips | The published month is listed; payslip shows | | |
| 11 | Press Download PDF, choose template, Download | One-page PDF, logo if uploaded | | |
| 12 | Upload an organization logo, reload the payslip | Logo appears | | |
| 13 | Try to approve as the generator, as an employee, as the wrong organization | Refused with the messages in Q26, Q27, Q29 | | |

## Validation checklist, v2 (organization admin on production, after files 35 to 40 and the deploy)

Never approve or publish the November 2026 draft or any real month as a test.

| Step | Where to click | Expected result | Pass or Fail |
|---|---|---|---|
| 1 | MFIN > Payroll | Six entries in order: Payroll home, Run payroll, Pay runs, Taxes and statutory, Reports, Setup; MFIN opens on Payroll home | |
| 2 | Payroll home | Tiles show dashes and both charts say "No approved runs yet"; the draft is not counted; "Continue the November draft" goes to Run payroll at step 3; to-do list shows real counts | |
| 3 | Run payroll, November 2026 | Opens at step 3 with the draft's totals; no generate call in the network log; step 2 lists skipped people with the Workforce hint | |
| 4 | Run payroll, a throwaway month (for example January 2027) | Create draft run; it appears on Pay runs; Cancel it | |
| 5 | Pay runs | Draft shown; each greyed button gives its reason; the USD company shows dollars | |
| 6 | Taxes and statutory | Empty state and zero tiles; in Rules add an authority; it appears in the list | |
| 7 | Reports | 15 cards, nine First release; register opens the draft as a draft; variance says "Needs a second run"; CSV totals match the screen; print shows no menus | |
| 8 | Reports > Bank payment sheet on a draft | Button disabled with the reason | |
| 9 | Setup | Ten sections, progress bar; upload a PNG logo: preview appears, reload keeps it, Administration > Organizations shows the same logo | |
| 10 | Setup > Pay calendar | Fixed day with no day is refused; day 28 and cut-off 20 saves; next five periods show those dates; reload keeps it; Tax rules shows "Not confirmed by your accountant" | |
| 11 | Workforce > People > Compensation (after files 29 and 30) | Set pay, bank account, tax profile for a test person; own record refused | |
| 12 | Sign in as a user without Export | CSV buttons disabled with the reason; no payment sheet | |

After the first real approval (the owner's decision): Taxes and statutory shows the obligation; Mark paid then Void keeps the voided row; the bank sheet downloads one CSV and adds one audit row.

## Every [VERIFY ON SCREEN] item

1. Q02: the exact label of the Payroll group heading in the MFIN menu.
2. Q03: whether an organization admin sees Payroll once the access file has been applied (depends on production state).
3. Q04: the exact tab and button names for assigning a role in Access Control, and whether PAYROLL_ADMIN is enabled for your organization.
4. Q14: the exact label of the per-payslip approve button in the payslip panel.
5. Q18: whether a correction flow for a published payslip has been added since this guide was written.

(Count: 5 distinct items, 6 tags inside the answers.)

## RAG test set (60 questions and the section that should answer each)

| # | Question | Answered by |
|---|---|---|
| 1 | Where do I find payroll in Druthion One? | Q02 |
| 2 | Who is allowed to run payroll? | Q03 |
| 3 | Why can't I approve the payroll I generated? | Q26, Q38 |
| 4 | How do I add a second payroll approver? | Q04 |
| 5 | What does Processing mean? | Q05 |
| 6 | What do I need to set up payroll for a new company? | Q06 |
| 7 | How do I upload our logo for the payslip? | Q07 |
| 8 | Why does my payslip have no CIN or address? | Q08 |
| 9 | How do I enter an employee's salary? | Q09 |
| 10 | How do I generate October payroll? | Q10 |
| 11 | Why were 9 employees skipped? | Q11 |
| 12 | How do I change an amount on a draft payslip? | Q12 |
| 13 | How do I add a bonus to one payslip? | Q13 |
| 14 | How do I approve all payslips? | Q14 |
| 15 | How do I make payslips visible to employees? | Q15 |
| 16 | How do I export the payroll register? | Q16 |
| 17 | I generated the wrong month, how do I redo it? | Q17 |
| 18 | Can I edit a payslip after it is published? | Q18 |
| 19 | Where does an employee see their payslip? | Q19 |
| 20 | How do I download my payslip as a PDF? | Q20 |
| 21 | My payslip for last month is not showing | Q21 |
| 22 | What is year to date on my payslip? | Q22 |
| 23 | Why is TDS 18 percent and Professional Tax zero? | Q23 |
| 24 | What does the US payslip look like? | Q24 |
| 25 | Does payroll create a bank payment file? | Q25, Q43 |
| 26 | I don't see Monthly Payroll in my menu | Q27 |
| 27 | Payroll says I must change my password | Q28 |
| 28 | It says that record is not in my active organization | Q29 |
| 29 | The payslip downloaded without the logo | Q30 |
| 30 | A payroll run already exists, what do I do? | Q32 |
| 31 | Where is Payroll home and what is the address? | Q33 |
| 32 | What is the order of the Payroll menu? | Q33 |
| 33 | How do I switch from MFIN to Workforce? | Q34 |
| 34 | Why don't I see Reports or Setup in my menu? | Q35 |
| 35 | Who can see Taxes and statutory? | Q35 |
| 36 | What do the tiles on Payroll home mean? | Q36 |
| 37 | Why is the November draft not counted on the dashboard? | Q36 |
| 38 | How do I create the monthly draft run? | Q37 |
| 39 | Can an organization admin approve their own payroll? | Q38 |
| 40 | Where do I enter an employee's bank account? | Q39 |
| 41 | Why can't I edit my own salary? | Q39 |
| 42 | Where do I upload the company logo for payslips? | Q40 |
| 43 | Why is the tax rate not editable? | Q40 |
| 44 | How do I set the pay date to the last working day? | Q41 |
| 45 | Is the pay date printed on the payslip? | Q41 |
| 46 | How do I download the payroll register as CSV? | Q42 |
| 47 | What does Needs a second run mean? | Q42 |
| 48 | How do I download the bank file with account numbers? | Q43 |
| 49 | Who downloaded the bank sheet? | Q43 |
| 50 | What does Due date not set mean? | Q44 |
| 51 | How do I add the professional tax authority and its due date? | Q45 |
| 52 | How do I record a challan and fix a wrong one? | Q46 |
| 53 | What is the circle on my payslip page? | Q47 |
| 54 | What does "Too many bank sheet downloads" mean? | Q48 |
| 55 | Does payroll post to the ledger or pay salaries? | Q49 |
| 56 | Where did Monthly Payroll go? | Q33 |
| 57 | Is there a way to request a pay change? | Q49 |
| 58 | Which reports are available and which are later? | Q42 |
| 59 | Why is nothing shown under Taxes and statutory? | Q44 |
| 60 | A new Payroll screen shows a database error | Q35 |

<!--
MAINTAINER APPENDIX (not part of any answer; source files this guide was built from)
Screens: src/features/mfin/screens/MonthlyPayrollScreen.tsx, PayslipDetailDrawer.tsx; src/features/wfo/pages/MyPayslipsPage.tsx;
src/features/organizations/components/OrganizationForm.tsx (Organization Logo); src/components/media/MediaUploadField.tsx, media-upload.service.ts (types, 5 MB).
Download and logo: src/features/wfo/payslip/ (PayslipTemplateDialog.tsx, payslip-download.ts, payslip-logo.ts, payslip-view.ts, PayslipOnScreen.tsx, PayslipDocument.tsx).
Messages: supabase/ats-adoption/13_payroll_stage2_functions_PROPOSED.sql and 20_payslip_download_PROPOSED.sql (applied); src/features/auth/pages/ChangePasswordPage.tsx.
Launcher and menu: src/features/launcher/product-catalog.ts; supabase/ats-adoption/12_payroll_stage1_interface_registration_PROPOSED.sql (screen "Monthly Payroll", module MFIN_PAYROLL).
Roles and access: docs/AUTH-AND-RBAC.md section 8; files 24 and 26. Setup facts: docs/payroll/PAYROLL-RUNBOOK.md, docs/payroll/PAYROLL-BUILD-BRIEF.md.
v2.0 additions: PayrollHomeScreen.tsx, SetupScreen.tsx, ReportsScreen.tsx, StatutoryScreen.tsx, RunPayrollScreen.tsx (src/features/mfin/screens); CompensationPage.tsx (src/features/wfo/pages); routes and keys in src/features/mfin/mfin-component-registry.ts and src/features/wfo/wfo-component-registry.ts; menu rows in supabase/ats-adoption/29, 30, 34 and 40; functions in 27, 31, 35 to 38; docs/payroll/PAYROLL-RUNBOOK.md for operations.
Not confirmed from code: the Payroll menu group label, Access Control tab names, the per-payslip approve button label (cut off in the source read).
-->
