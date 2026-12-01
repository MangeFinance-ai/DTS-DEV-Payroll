# Payroll enhancements: what the new notes change

25 November 2026. Compares the four new notes in this folder and `../PF_in_Indian_Payroll_Notes.docx` with the payroll that exists today and with the plans already written for the complete payroll. Nothing here is applied, built or committed. It is a planning document.

**Sources compared**

| New notes (read in full) | Existing plans and state (read) |
|---|---|
| `Payroll_Notes.docx` (US vs India overview) | `PAYROLL-BUILD-BRIEF.md` (this folder, 30–31 Oct) |
| `Annual_CTC_Payroll_Notes.docx` | `../PAYROLL-RUNBOOK.md`, `../PAYROLL-USER-GUIDE.md`, `../PAYROLL-DAY-ONE-GUIDE.md` |
| `FICA_Tax_Payroll_Notes.docx` | `../../payroll-program-handoff/docs/program/` `SCOPE.md`, `LIVE-AUDIT.md` (10 Nov), `MFIN-BUILD-PROMPT.md`, `WFO-BUILD-PROMPT.md` |
| `../PF_in_Indian_Payroll_Notes.docx` | `../../payroll-prototype/RECONCILIATION-DESIGN.md`, code under `src/features/wfo/` |

## 1. The short version

1. **The biggest difference is Provident Fund.** The built payroll applies no PF at all (User Guide Q23: "PF is not applied"). The program plan assumes a 15,000 ceiling or "full basic" and leaves the ceiling empty for the accountant. The new notes say the ceiling is ₹25,000 from 17 September 2026, split the employer share three ways, and add an employee election above the ceiling. The plan's PF rule rows, tests and accountant questions need to change before they are written.
2. **The 18% flat TDS is wrong for the seeded people, by a lot.** The notes put the new-regime tax-free limit at ₹12.75 lakh a year. Both org 181 employees earn far less (₹2.16 lakh and ₹1.2 lakh a year), so correct TDS is 0, not ₹3,240 and ₹1,800 a month. The plan already replaces the flat rate with slabs after the accountant signs off. This confirms that the placeholder must not survive into a real month.
3. **The seeded pay structure breaks the 50% basic rule.** Udaya's basic is ₹5,000 of ₹18,000 (27.8%). Poorna's is exactly 50%. Nothing in the build checks this rule today.
4. **ESI would apply to both seeded people** if the ₹21,000 gross threshold is right, because their gross is ₹18,000 and ₹10,000. The plan lists ESI as a rule type but asks the accountant whether it applies to anyone.
5. **"CTC" means two different things.** The notes include the employer's PF and gratuity inside CTC. The program's own worked examples treat CTC as gross pay and add employer costs on top. This must be settled before any CTC calculator is built.
6. **The US notes agree with the plan.** FICA at 6.2% and 1.45% matches the plan's worked examples to the cent. The gaps are small: the 2026 wage base to confirm, and the overtime rule.

## 2. What the new notes say

| Note | Content that matters for the build |
|---|---|
| PF in Indian payroll (updated 25 Nov 2026) | Employee 12%. Employer 3.67% to EPF, 8.33% to pension (EPS), 0.5% EDLI, plus admin charges (about 0.5%, check). Ceiling ₹25,000 from 17 Sep 2026 (was ₹15,000), so the maximum employee PF is ₹3,000 (was ₹1,800). Contributing above the ceiling is voluntary and recorded per employee. EPS may still be limited to ₹15,000 under notification G.S.R. 890(E) of 15 Oct 2026. September 2026 is a split month (15,000 for 1–16 Sep, 25,000 for 17–30 Sep). Monthly steps: check UAN and KYC, PF wages after LOP and arrears, the two shares, ECR return, challan by the 15th, payslip and books. VPF, proration on joining and exit. |
| Annual CTC (India) | CTC → gross (minus the employer's PF and gratuity) → in-hand (minus the employee's PF, PT, TDS). Basic at least 50% of CTC. ESI only if monthly gross is ₹21,000 or less (0.75% employee, 3.25% employer). Gratuity about 4.81% of basic, after 5 years (1 year for fixed-term staff). PT up to ₹2,500 a year in some states. Worked ₹12 lakh example: in-hand ₹91,395. TDS due by the 7th, PF and ESI by the 15th. New regime tax-free up to ₹12.75 lakh. Year-end Form 16. |
| FICA (US, 2026) | Social Security 6.2% each side up to $184,500. Medicare 1.45% each side, no limit. Additional Medicare 0.9% employee only, above $200,000. 401(k) still bears FICA. Form 941 quarterly, W-2 yearly. Contractors have no FICA withheld. Worked example: $5,000 pay gives $382.50 each side, $765 to the IRS. |
| Payroll notes (US vs India) | Frequency (US weekly or bi-weekly, India monthly), salary quoted as hourly/annual vs CTC, W-4 vs yearly estimate, 401(k) optional vs PF mandatory, 1.5x overtime after 40 hours a week (US), tax year Jan–Dec vs Apr–Mar, W-2 vs Form 16. |

Each note says it is general information and that rates change. The PF note says PF rules changed several times in 2026. **I have not checked any of these figures against EPFO, the Ministry of Labour, the IRS or the Income Tax Department.** The accountant sign-off step (checklist C13) is the control for that; see section 6.

## 3. Where the payroll stands today

Taken from the existing documents, not re-checked against the live database today. `LIVE-AUDIT.md` is dated 10 Nov and the runbook 2 Nov; the brief's own status block is 31 Oct.

- **Built (org 181, India):** run generation, approve and publish, My Payslips, payslip PDF with an India variant, CSV register, payroll home, setup, reports, taxes and statutory obligations with challan recording, bank sheet.
- **Rates in the build:** TDS is a flat 18% of gross. Professional Tax prints 0.00 (no Telangana slab supplied). **No PF, no ESI, no gratuity.**
- **Schema that is ready:** `wfo_payslip_deduction.deduction_type` allows `pf_employee`, `pf_employer`, `pt`, `tds`, `advance`, `loan`, `other`. The employee tax profile already holds PAN, tax regime, PT state, an NPS opt-in, and the US W-4 fields. The statutory rate tables (`mfin.tax_rate`, `tax_category`, `tax_jurisdiction`) exist but hold 0 rows.
- **Known defects (LIVE-AUDIT):** slab methods write 0.00; currency is chosen per organization, not per legal entity; the component config has **no ceiling or cap column**, so a PF rule could not be capped even if one existed.
- **Not built:** ledger posting from the Run payroll screen (a separate Post to ledger screen exists), salary payment records, US payroll rules (the Statutory screen shows "Later" for USD), reconciliation (design only), pay groups.
- **Correction (26 Nov):** the runbook says year-end tax certificates are not built, but the code has a Tax forms screen (`TaxFormsScreen.tsx`, interface `MFIN_TAX_FORMS`) with Form 16 Part A generation, employee declarations (12BB) and W-2/W-4 handling, backed by migrations `20261111093000`–`20261111096000`. Whether those are applied on production is not verified. This also means the C27 "year-end data views" row in section 4 (#18) is partly overtaken by existing code. See `docs/extractionsFromPayroll.md` for the full map.
- **Planned, not started (program of 9–10 Nov):** checklists C1–C28. C7 builds the rules engine, C12 seeds rules as *unverified*, C13 is the accountant review, C14 is the calculation engine, C16 ledger posting, C22–C25 the front end, C26 go-live, C27 year-end data (after go-live).

## 4. The differences

"Plan" means the program documents in section 3. "Build" means what runs today.

| # | Topic | New notes | Plan / build today | Difference and what to do |
|---|---|---|---|---|
| 1 | **PF wage ceiling** | ₹25,000 from 17 Sep 2026 (₹15,000 before). Max employee PF ₹3,000. | Plan: accountant question 3 asks "ceiling of 15,000 or full basic". File 50 leaves the cap empty. Build: no PF. The "Rahul" example charges EPF on full basic (₹12,000). | The question is stale. Replace it with the new rule (E1). The ceiling must be an effective-dated rule row, because it changed mid-September 2026. |
| 2 | **Employer PF split** | 3.67% EPF + 8.33% EPS + 0.5% EDLI + admin (about 0.5%). | Plan: "employer EPF 12,000" as one line, EDLI plus admin as another. | EPS is a separate liability and a separate ECR column. Split the employer share into its parts (E1). |
| 3 | **EPS limit** | May stay ₹15,000 under G.S.R. 890(E), 15 Oct 2026; "verify how it applies". | Not in the plan. | A second ceiling. Needs its own rule row and an accountant answer (section 6). |
| 4 | **Above-ceiling PF** | Voluntary; record each employee's choice. VPF is a separate voluntary amount. | Plan mentions "voluntary higher contribution" only as a question. No employee-level field. | Add a per-employee PF election and VPF amount (E1, E6). |
| 5 | **PF wages and the 50% rule** | PF wages follow the new labour codes. Basic at least 50% of total pay. | Plan: Basic is read from the employee's compensation (the old "50% of other earnings" inversion is gone). Nothing checks the 50% rule. | Add a check on compensation entry and use it when defining PF wages (E2). Udaya (27.8%) fails it today. |
| 6 | **ESI** | Gross ₹21,000 or less: 0.75% employee, 3.25% employer. | Plan: ESI is a rule type; "does it apply to anyone?" is accountant question 4. Build: none. | If it applies, both seeded employees are covered (E3). |
| 7 | **Gratuity** | 4.81% of basic; paid after 5 years, **1 year for fixed-term staff**. | Plan: 4.81% provision on basic, correct. No eligibility concept. | Provision matches. Add a fixed-term flag only if eligibility will be tracked (E4). |
| 8 | **Meaning of CTC** | CTC includes the employer's PF and gratuity. Gross = CTC minus those. | Plan examples: "CTC 24,00,000: gross 2,00,000" with employer EPF, EDLI and gratuity on top. Build: no CTC field; pay is stored as monthly component rows. | Two definitions. Settle one before an offer-letter or CTC builder exists (section 6, E5). |
| 9 | **CTC breakup tool** | Offer-letter CTC split into Basic (50%), HRA, special allowance (balancing figure), company PF, gratuity. | Not in the requirement catalogue. Out-of-scope rule 1 forbids rebuilding the compensation engine. | New, so it needs a change request ID under `SCOPE.md` section 4 (E5). |
| 10 | **TDS method** | Annual estimate spread monthly. New regime default, tax-free to ₹12.75 lakh. Old regime keeps HRA, 80C and similar. | Plan: slab-based annual projection, standard deduction, 87A rebate, 4% cess as rule rows. **Build: flat 18%.** | The plan agrees with the notes. The flat 18% overstates TDS massively for the seeded people. Keep it only as the test placeholder the brief says it is (E8). |
| 11 | **Statutory due dates** | Income tax by the 7th. PF and ESI by the 15th of the next month. | Plan: obligations take due dates from the Rules tab. | Check the Rules tab holds the 7th and the 15th (E7). |
| 12 | **PF filing steps** | UAN and KYC check, ECR return, challan, reconciliation. | Plan: EPFO ECR *upload* is out of scope (outbound). A CSV for a person to upload is in scope. Reports lists "Provident fund return data" as Later. UAN exists only as an onboarding checklist item, not as a field. | Add a UAN field and an ECR-format CSV export. Do not build the upload (E6, E7). |
| 13 | **September 2026 split month** | 15,000 for 1–16 Sep, 25,000 for 17–30 Sep. | Not in the plan. Org 181's first run is October 2026. | Only matters for arrears, back-dated runs or another organization. The effective-dated rule covers it without special code. Low priority. |
| 14 | **Joining and exit proration** | Prorate PF for part months; update the exit date on the portal. | Plan: LOP days come from timesheets and leave (C17, C18, not started). Build: LOP is 0. | PF wages must read LOP and part-month days once those inputs exist. |
| 15 | **US FICA** | Social Security 6.2% to $184,500; Medicare 1.45%; Additional Medicare 0.9% above $200,000 (employee only). | Plan: `SOCIAL_SECURITY`, `MEDICARE`, `ADDL_MEDICARE` rule types and employer FICA accounts exist. Worked examples ($10,000 gives $620 and $145) match. | Agrees. Confirm the 2026 wage base when file 50 is written; the plan sources it from a workbook (D4 asks for IRS tables). |
| 16 | **US overtime** | 1.5x after 40 hours a week for hourly staff. | Plan carries `overtime_hours` as an input and an OVERTIME component. The 1.5x/40-hour rule is not stated anywhere. | Add it as a rule for non-exempt hourly employees (E9). |
| 17 | **US pay frequency** | Weekly or bi-weekly is normal. | Plan D3: store every frequency, generate monthly only. | Compatible, but a real US org may need D3 turned on. Ask the owner when org 178 goes live. |
| 18 | **US forms** | Form 941 quarterly; W-2 yearly; contractors have no FICA (SECA for self-employed). | Plan: W-2 and 1099 data views are after go-live (C27); contractor tax is C28; accountant question 10 is the 941 deposit schedule. | Agrees. Note a 941 is a quarterly *return*; the deposit schedule (monthly or semi-weekly) is a separate setting. |
| 19 | **Professional Tax** | Up to ₹2,500 a year, some states. | Plan: ₹200 for KA and TS, Telangana slab still missing. | Consistent. Still blocked on the Telangana slab. |
| 20 | **Fiscal year** | India Apr–Mar; US Jan–Dec. | Build: India fiscal year for INR payslips, calendar year for others. | Agrees. |

## 5. What the new notes confirm (no change needed)

- Gratuity at 4.81% of basic. The Rahul example (₹4,810 on ₹1,00,000) and the ₹12 lakh CTC example (₹2,405 on ₹50,000) both reproduce it.
- India TDS as a slab-based annual projection. I recomputed two of the plan's worked examples with the new-regime slabs (standard deduction ₹75,000, 4% cess): ₹15 lakh gives ₹8,125 a month and ₹24 lakh gives ₹24,375 a month, both as the plan states. That is my arithmetic and the accountant still verifies it.
- US: Social Security and Medicare on gross, with 401(k) not reducing them (plan: gross $10,000, 401(k) $500, Social Security $620).
- Year-end documents as data for the accountant, not filed forms (Form 16 and W-2), after go-live.
- Maker-checker, the privilege model and the "do not rebuild" rule from `LIVE-AUDIT.md`: nothing in the new notes touches them.

## 6. Decisions and questions to settle (owner and accountant)

**Add to the accountant's packet (C13).** Replace question 3 and extend question 4:

1. PF ceiling: ₹25,000 from 17 Sep 2026. Confirm the date, the amount, and the split-month treatment for any September payroll.
2. EPS: does the ₹15,000 limit (G.S.R. 890(E), 15 Oct 2026) apply to us? If yes, the employer split changes. For PF wages of ₹20,000 the notes give ₹734 EPF + ₹1,666 EPS; with a ₹15,000 EPS limit it would be about ₹1,150 EPF + ₹1,250 EPS (my arithmetic, not a stated figure).
3. PF wages: is it Basic, or the greater of Basic and 50% of total pay? Which components count as "wages"?
4. Above-ceiling PF: do we offer it, who decides, and what is the default for existing staff?
5. ESI: does the ₹21,000 gross threshold apply to us, and at what coverage?
6. Gratuity eligibility for fixed-term staff (1 year).

**Owner decisions:**

- **CTC definition.** Does CTC include employer PF and gratuity (the notes) or equal gross with employer costs on top (the current examples)? My recommendation is the notes' definition, because it matches the offer letter.
- **Seed data.** Udaya's structure fails the 50% rule. Keep it as test data, restructure it, or accept a warning? The brief fixes the October acceptance numbers (gross 18,000, TDS 3,240, net 14,760), so changing it means changing those too.
- **Raise a change request for the CTC breakup tool (E5)?** It is outside the requirement catalogue, so under `SCOPE.md` section 4 it needs one.

## 7. Proposed enhancements

Each is an extension of what exists, in line with `LIVE-AUDIT.md`: check the existing tables and functions first, and "edit this" or "load data into this" beats "create this". All SQL stays `PROPOSED`, forward-only, with a rollback and a VERIFY file, and none touches production directly (brief section 2).

| ID | Enhancement | Touches | Depends on | Notes |
|---|---|---|---|---|
| E1 | **PF engine.** Effective-dated EPF ceiling and a separate EPS ceiling as rule rows. Cap column on component config. Employer split into EPF, EPS, EDLI, admin. Per-employee election and VPF. | C7 rules, C12 seed, C14 engine; new deduction types need a forward migration because `deduction_type` is a closed list today | Accountant answers 1–4 | The largest piece. No PF is applied today. |
| E2 | **50% basic check and PF-wage definition.** Warn on compensation entry; apply the wage definition in the engine. | Compensation save function; C14 | Accountant answer 3 | Warn first; block only if the accountant wants it. |
| E3 | **ESI.** Threshold test, employee and employer rates, eligibility per employee. | C7, C12, C14 | Accountant answer 5 | Both seeded employees would be in scope. |
| E4 | **Gratuity eligibility flag** for fixed-term staff. | Employee record | Accountant answer 6 | Optional. The provision itself is already planned. |
| E5 | **CTC breakup tool.** Annual CTC in; Basic 50%, HRA, special allowance (balancing figure), company PF, gratuity out. Writes ordinary compensation rows. | WFO Employment & Benefits (C19), Compensation dashboard (C21) | Owner decision on CTC; change request ID | The ₹12 lakh example in the notes is the acceptance test. |
| E6 | **Employee identifiers.** UAN as a masked field next to PAN. Keep the existing rule that secrets never reach a log or message. | Employee tax profile (extends PAN, regime, PT state already there) | None | UAN is only an onboarding checklist item today. |
| E7 | **Provident fund return data.** Move "Provident fund return data" from Later to the first reports slice; ECR-format CSV for a person to upload. Check due-date rows (7th, 15th). | Reports, Taxes and statutory | E1, E6 | The EPFO upload stays out of scope (outbound connection). |
| E8 | **TDS.** No design change. Add the notes' ₹12 lakh case to the test set. Keep the 18% row only until C13 retires it. | C13, C14 | Accountant sign-off | Confirms the existing plan. |
| E9 | **US.** Confirm the 2026 Social Security base against the notes when file 50 is written. Add the 1.5x/40-hour overtime rule for non-exempt hourly staff. | File 50, C14 | D4 | Small. |
| E10 | **Golden tests.** Add the notes' worked cases to C26 (below). | C26 | E1, E3, E5, E9 | Cheap; the figures already exist. |

**Suggested order:** settle the section 6 questions → update the C13 packet and file 50 rule rows (E1, E3, E9) → E6 (UAN) → C14 engine work (E1–E3) → E7 → E5 → E10. The accountant gates everything that produces a real month; nothing here changes the standing rule that no real month is approved before then.

**Golden cases to add**

| Case | Source | Expected |
|---|---|---|
| ₹12 lakh CTC (₹1,00,000 a month) | Annual CTC note | Basic 50,000; HRA 20,000; special allowance 24,595; gross 94,595; company PF 3,000; gratuity 2,405; employee PF 3,000; PT 200; TDS 0; in-hand 91,395 |
| PF wages ₹20,000 | PF note | Employee 2,400; employer 2,400 (about 734 EPF + 1,666 EPS, subject to the EPS limit) |
| September 2026 PF | PF note | Ceiling 15,000 for 1–16 Sep, 25,000 for 17–30 Sep |
| US $5,000 pay | FICA note | Social Security 310.00; Medicare 72.50; employee total 382.50; employer match 382.50; IRS total 765.00 |
| US wages crossing $184,500 | FICA note | Social Security stops once the year's wages reach the base |

## 8. What the seeded people would look like (illustration only)

This applies the notes' rules to the org 181 seed data to show the size of the change. It is **not** a result to test against: the figures depend on the unresolved questions above and on accountant verification. The brief's October acceptance numbers stay as they are until then.

| | Udaya | Poorna |
|---|---|---|
| Gross (monthly) | 18,000 | 10,000 |
| Basic as a share of gross | 27.8% (fails the 50% rule) | 50.0% |
| Annual gross | 2,16,000 | 1,20,000 |
| TDS today (flat 18%) | 3,240 | 1,800 |
| TDS under the new regime (notes) | 0 | 0 |
| PF wages, if "greater of Basic and 50% of pay" | 9,000 | 5,000 |
| Employee PF at 12% (below the ceiling) | 1,080 | 600 |
| ESI employee at 0.75% (gross at or below ₹21,000) | 135 | 75 |
| Net, today | 14,760 | 8,200 |
| Net, illustrative | 16,785 | 9,325 |

The shift for these two is net pay *up* by about ₹2,000 and ₹1,100, because the TDS placeholder is removed while PF and ESI are added. Employer cost also rises (employer PF, EPS, EDLI, ESI 3.25%, gratuity).

## 9. What this document did not do

- It did not query the live database or run any SQL. Live state comes from the existing documents and the code in the repository.
- It did not verify any statutory figure from the notes against an official source.
- It did not change code, migrations, the existing payroll documents or the user's untracked `docs/extractionsFromPayroll.md`.
- Because the accountant answers are not in, section 8 and the golden cases for PF are provisional.
