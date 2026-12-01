# Tables — DTS-DEV-Payroll (generated)

Source of each table: `live-structure-snapshot` (structure-only dump of the live schema, most reliable), `migration` (tracked history) or `proposal` (unapplied). Column lists are the last definition seen. Tables created outside tracked migrations and absent from the snapshot are NOT listed — see the README's Known gaps. Verify against DEV before relying on a column.

## `mfin.payroll_account_map`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `legal_entity_id` | uuid | no |  | mfin.legal_entity(id) |
| `role_code` | text | no |  | mfin.payroll_account_role(role_code) |
| `statutory_code` | text | yes |  |  |
| `deduction_type` | text | yes |  |  |
| `account_id` | uuid | no |  | mfin.account(id) |
| `status` | text | no | 'ACTIVE' |  |
| `note` | text | yes |  |  |
| `created_at` | timestamptz | no | now() |  |
| `created_by` | uuid | no |  |  |
| `updated_at` | timestamptz | no | now() |  |
| `updated_by` | uuid | no |  |  |

## `mfin.payroll_account_role`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `role_code` (PK) | text | no |  |  |
| `role_name` | text | no |  |  |
| `normal_side` | text | no |  |  |
| `allowed_account_types` | text[] | no |  |  |
| `keyed_by` | text | no | 'NONE' |  |
| `is_required` | boolean | no | false |  |
| `display_order` | integer | no |  |  |
| `description` | text | yes |  |  |

## `mfin.payroll_posting_line`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | uuid | no | gen_random_uuid() |  |
| `posting_id` | uuid | no |  | mfin.payroll_run_posting(id) |
| `journal_entry_line_id` | uuid | yes |  | mfin.journal_entry_line(id) |
| `line_role` | text | no |  | mfin.payroll_account_role(role_code) |
| `statutory_code` | text | yes |  |  |
| `deduction_type` | text | yes |  |  |
| `account_id` | uuid | no |  | mfin.account(id) |
| `payslip_id` | uuid | yes |  | wfo.wfo_payslip(payslip_id) |
| `employee_id` | uuid | yes |  | wfo.wfo_employee(employee_id) |
| `source_kind` | text | no |  |  |
| `source_line_id` | uuid | yes |  |  |
| `debit_amount` | numeric | no | 0 |  |
| `credit_amount` | numeric | no | 0 |  |

## `mfin.payroll_run_posting`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `legal_entity_id` | uuid | no |  | mfin.legal_entity(id) |
| `run_id` | uuid | no |  | wfo.wfo_payroll_run(run_id) |
| `kind` | text | no | 'ACCRUAL' |  |
| `journal_entry_id` | uuid | no |  | mfin.journal_entry(id) |
| `status` | text | no | 'POSTED' |  |
| `posting_date` | date | no |  |  |
| `date_reason` | text | yes |  |  |
| `currency_code` | text | no |  |  |
| `total_debit` | numeric | no |  |  |
| `total_credit` | numeric | no |  |  |
| `line_count` | integer | no |  |  |
| `source_hash` | text | no |  |  |
| `posted_by` | uuid | no |  |  |
| `posted_at` | timestamptz | no | now() |  |
| `reversed_by` | uuid | yes |  |  |
| `reversed_at` | timestamptz | yes |  |  |
| `reversal_reason` | text | yes |  |  |

Constraints:
- `check (total_debit = total_credit)`

## `mfin.payroll_run_posting_exclusion`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `run_id` (PK) | uuid | no |  | wfo.wfo_payroll_run(run_id) |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `reason` | text | no |  |  |
| `excluded_by` | uuid | no |  |  |
| `excluded_at` | timestamptz | no | now() |  |

## `mfin.tax_category`

Source: live-structure-snapshot · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | "uuid" | no | "gen_random_uuid"() |  |
| `tax_regime_id` | "uuid" | no |  |  |
| `category_code` | "public"."citext" | no |  |  |
| `category_name` | "text" | no |  |  |
| `recoverable` | boolean | no | false |  |
| `status` | "text" | no | 'ACTIVE'::"text" |  |
| `created_at` | timestamp with time zone | no | "now"() |  |
| `created_by` | "uuid" | no |  |  |
| `updated_at` | timestamp with time zone | no | "now"() |  |
| `updated_by` | "uuid" | no |  |  |

Constraints:
- `tax_category_pkey: PRIMARY KEY ("id")`
- `fk_tax_category_tax_regime_id: FOREIGN KEY ("tax_regime_id") REFERENCES "mfin"."tax_regime"("id")`

## `mfin.tax_jurisdiction`

Source: live-structure-snapshot · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | "uuid" | no | "gen_random_uuid"() |  |
| `tax_regime_id` | "uuid" | no |  |  |
| `parent_jurisdiction_id` | "uuid" | yes |  |  |
| `jurisdiction_code` | "public"."citext" | no |  |  |
| `jurisdiction_name` | "text" | no |  |  |
| `jurisdiction_level_code` | "text" | no |  |  |
| `country_id` | bigint | no |  |  |
| `state_id` | bigint | no |  |  |
| `city_id` | bigint | no |  |  |
| `status` | "text" | no | 'ACTIVE'::"text" |  |
| `created_at` | timestamp with time zone | no | "now"() |  |
| `created_by` | "uuid" | no |  |  |
| `updated_at` | timestamp with time zone | no | "now"() |  |
| `updated_by` | "uuid" | no |  |  |

Constraints:
- `tax_jurisdiction_pkey: PRIMARY KEY ("id")`
- `fk_tax_jurisdiction_city_id: FOREIGN KEY ("city_id") REFERENCES "core"."city"("city_id")`
- `fk_tax_jurisdiction_country_id: FOREIGN KEY ("country_id") REFERENCES "core"."country"("country_id")`
- `fk_tax_jurisdiction_parent_jurisdiction_id: FOREIGN KEY ("parent_jurisdiction_id") REFERENCES "mfin"."tax_jurisdiction"("id")`
- `fk_tax_jurisdiction_state_id: FOREIGN KEY ("state_id") REFERENCES "core"."state"("state_id")`
- `fk_tax_jurisdiction_tax_regime_id: FOREIGN KEY ("tax_regime_id") REFERENCES "mfin"."tax_regime"("id")`

## `mfin.tax_rate`

Source: live-structure-snapshot · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | "uuid" | no | "gen_random_uuid"() |  |
| `tax_category_id` | "uuid" | no |  |  |
| `tax_jurisdiction_id` | "uuid" | no |  |  |
| `rate_percent` | numeric(9,4) | no |  |  |
| `effective_from` | "date" | no |  |  |
| `effective_to` | "date" | yes |  |  |
| `status` | "text" | no | 'ACTIVE'::"text" |  |
| `created_at` | timestamp with time zone | no | "now"() |  |
| `created_by` | "uuid" | no |  |  |
| `updated_at` | timestamp with time zone | no | "now"() |  |
| `updated_by` | "uuid" | no |  |  |

Constraints:
- `tax_rate_pkey: PRIMARY KEY ("id")`
- `fk_tax_rate_tax_category_id: FOREIGN KEY ("tax_category_id") REFERENCES "mfin"."tax_category"("id")`
- `fk_tax_rate_tax_jurisdiction_id: FOREIGN KEY ("tax_jurisdiction_id") REFERENCES "mfin"."tax_jurisdiction"("id")`

## `mfin.tax_regime`

Source: live-structure-snapshot · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `id` (PK) | "uuid" | no | "gen_random_uuid"() |  |
| `organization_id` | bigint | no |  |  |
| `regime_code` | "public"."citext" | no |  |  |
| `regime_name` | "text" | no |  |  |
| `country_id` | bigint | no |  |  |
| `regime_type_code` | "text" | no |  |  |
| `status` | "text" | no | 'ACTIVE'::"text" |  |
| `created_at` | timestamp with time zone | no | "now"() |  |
| `created_by` | "uuid" | no |  |  |
| `updated_at` | timestamp with time zone | no | "now"() |  |
| `updated_by` | "uuid" | no |  |  |

Constraints:
- `tax_regime_pkey: PRIMARY KEY ("id")`
- `fk_tax_regime_country_id: FOREIGN KEY ("country_id") REFERENCES "core"."country"("country_id")`
- `fk_tax_regime_organization_id: FOREIGN KEY ("organization_id") REFERENCES "core"."organization"("organization_id")`

## `wfo.wfo_benefit_enrollment`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `enrollment_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  |  |
| `employee_id` | uuid | no |  |  |
| `plan_name` | text | no |  |  |
| `benefit_type` | text | no |  |  |
| `coverage` | text | yes |  |  |
| `employee_amount` | numeric(14, 2) | no | 0 |  |
| `employer_amount` | numeric(14, 2) | no | 0 |  |
| `currency_code` | char(3) | no |  |  |
| `how_paid` | text | no |  |  |
| `effective_from` | date | no |  |  |
| `effective_to` | date | yes |  |  |
| `notes` | text | yes |  |  |
| `replaces_enrollment_id` | uuid | yes |  | wfo.wfo_benefit_enrollment(enrollment_id) |
| `created_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_benefit_enrollment_period_chk check (effective_to is null or effective_to >= effective_from)`

## `wfo.wfo_compensation_change`

Source: proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `change_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  |  |
| `employee_id` | uuid | no |  |  |
| `compensation_id` | uuid | yes |  |  |
| `component` | text | no |  |  |
| `event` | text | no |  |  |
| `old_amount` | numeric(14, 2) | yes |  |  |
| `new_amount` | numeric(14, 2) | yes |  |  |
| `currency_code` | text | yes |  |  |
| `old_effective_from` | date | yes |  |  |
| `new_effective_from` | date | yes |  |  |
| `old_effective_to` | date | yes |  |  |
| `new_effective_to` | date | yes |  |  |
| `reason` | text | yes |  |  |
| `changed_by_auth_user_id` | uuid | yes |  |  |
| `changed_at` | timestamptz | no | now() |  |
| `approval_reference` | text | yes |  |  |

## `wfo.wfo_employee_compensation`

Source: migration · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `employee_compensation_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `employee_id` | uuid | no |  | wfo.wfo_employee(employee_id) |
| `compensation_type` | text | no | 'base_salary' |  |
| `amount` | numeric(14,2) | no |  |  |
| `currency_code` | text | no | 'USD' |  |
| `effective_from` | date | no |  |  |
| `effective_to` | date | yes |  |  |
| `change_reason` | text | yes |  |  |
| `status` | boolean | no | true |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by` | bigint | yes |  | admin.app_user(user_id) |
| `updated_by` | bigint | yes |  | admin.app_user(user_id) |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |
| `frequency` | text | yes |  |  |
| `source` | text | yes |  |  |

Constraints:
- `constraint wfo_employee_compensation_amount_positive check (amount >= 0)`
- `constraint wfo_employee_compensation_effective_order check (effective_to is null or effective_to >= effective_from)`
- `wfo_employee_compensation_created_by_auth_user_id_fkey: FOREIGN KEY (created_by_auth_user_id) references auth.users (id) on delete set null`
- `wfo_employee_compensation_updated_by_auth_user_id_fkey: FOREIGN KEY (updated_by_auth_user_id) references auth.users (id) on delete set null`

## `wfo.wfo_job_pay_band`

Source: migration · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `job_pay_band_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `job_id` | uuid | no |  | wfo.wfo_job(job_id) |
| `band_code` | text | no |  |  |
| `min_amount` | numeric(14,2) | no |  |  |
| `max_amount` | numeric(14,2) | no |  |  |
| `currency_code` | text | no | 'USD' |  |
| `status` | boolean | no | true |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by` | bigint | yes |  | admin.app_user(user_id) |
| `updated_by` | bigint | yes |  | admin.app_user(user_id) |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_job_pay_band_range check (max_amount >= min_amount)`
- `wfo_job_pay_band_created_by_auth_user_id_fkey: FOREIGN KEY (created_by_auth_user_id) references auth.users (id) on delete set null`
- `wfo_job_pay_band_updated_by_auth_user_id_fkey: FOREIGN KEY (updated_by_auth_user_id) references auth.users (id) on delete set null`

## `wfo.wfo_payroll_authority`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `authority_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `name` | text | no |  |  |
| `country_code` | text | yes |  |  |
| `statutory_codes` | text[] | no | '{}' |  |
| `payment_due_day` | smallint | yes |  |  |
| `payment_due_month_offset` | smallint | yes |  |  |
| `return_frequency` | text | yes |  |  |
| `return_due_day` | smallint | yes |  |  |
| `return_due_month_offset` | smallint | yes |  |  |
| `registration_label` | text | yes |  |  |
| `registration_number` | text | yes |  |  |
| `status` | boolean | no | true |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_payroll_authority_name_check check (btrim(name) <> '')`
- `constraint wfo_payroll_authority_pay_day_check check (payment_due_day is null or payment_due_day between 1 and 31)`
- `constraint wfo_payroll_authority_pay_offset_check check (payment_due_month_offset is null or payment_due_month_offset in (0, 1))`
- `constraint wfo_payroll_authority_return_freq_check check (return_frequency is null or return_frequency in ('monthly', 'quarterly', 'annual', 'none'))`
- `constraint wfo_payroll_authority_return_day_check check (return_due_day is null or return_due_day between 1 and 31)`
- `constraint wfo_payroll_authority_return_offset_check check (return_due_month_offset is null or return_due_month_offset in (0, 1))`

## `wfo.wfo_payroll_calendar`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `calendar_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `pay_frequency` | text | no | 'monthly' |  |
| `period_rule` | text | no | 'calendar_month' |  |
| `cutoff_day` | smallint | yes |  |  |
| `pay_date_rule` | text | no |  |  |
| `pay_day` | smallint | yes |  |  |
| `reminder_days` | smallint | yes |  |  |
| `status` | boolean | no | true |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_payroll_calendar_frequency_check check (pay_frequency in ('monthly'))`
- `constraint wfo_payroll_calendar_period_rule_check check (period_rule in ('calendar_month'))`
- `constraint wfo_payroll_calendar_cutoff_check check (cutoff_day is null or cutoff_day between 1 and 28)`
- `constraint wfo_payroll_calendar_pay_rule_check check (pay_date_rule in ('fixed_day', 'last_day', 'last_working_day'))`
- `constraint wfo_payroll_calendar_pay_day_check check (pay_day is null or pay_day between 1 and 28)`
- `constraint wfo_payroll_calendar_pay_day_required check (pay_date_rule <> 'fixed_day' or pay_day is not null)`
- `constraint wfo_payroll_calendar_reminder_check check (reminder_days is null or reminder_days between 0 and 30)`

## `wfo.wfo_payroll_download_log`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `log_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `kind` | text | no |  |  |
| `payslip_id` | uuid | yes |  | wfo.wfo_payslip(payslip_id) |
| `run_id` | uuid | yes |  | wfo.wfo_payroll_run(run_id) |
| `template_id` | uuid | yes |  | mfin.invoice_template(id) |
| `actor_auth_user_id` | uuid | no |  |  |
| `created_at` | timestamptz | no | now() |  |

Constraints:
- `wfo_payroll_download_log_kind_check: CHECK (kind in ('payslip_pdf', 'register_csv', 'bank_sheet'))`

## `wfo.wfo_payroll_setup_step`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `step_code` | text | no |  |  |
| `completed_at` | timestamptz | no | now() |  |
| `completed_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `primary key (organization_id, step_code)`
- `constraint wfo_payroll_setup_step_code_check check (step_code in ('company_logo', 'payslip_template', 'pay_components', 'pay_calendar', 'pay_groups', 'statutory_registrations', 'tax_rules', 'salary_bank_account', 'approvals_roles', 'ledger_`
- `wfo_payroll_setup_step_code_check: CHECK (step_code in ('company_logo', 'ledger_accounts', 'pay_components', 'pay_calendar', 'pay_groups', 'statutory_registrations', 'salary_bank_account', 'approvals_roles'))`

## `wfo.wfo_payroll_statutory_filing`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `filing_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `authority_id` | uuid | no |  | wfo.wfo_payroll_authority(authority_id) |
| `period_start` | date | no |  |  |
| `period_end` | date | no |  |  |
| `filed_on` | date | no |  |  |
| `acknowledgement_number` | text | no |  |  |
| `status` | text | no | 'recorded' |  |
| `void_reason` | text | yes |  |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |
| `voided_at` | timestamptz | yes |  |  |
| `voided_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_payroll_statutory_filing_period_check check (period_end >= period_start)`
- `constraint wfo_payroll_statutory_filing_ack_check check (btrim(acknowledgement_number) <> '')`
- `constraint wfo_payroll_statutory_filing_status_check check (status in ('recorded', 'voided'))`

## `wfo.wfo_payroll_statutory_payment`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `payment_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `run_id` | uuid | no |  | wfo.wfo_payroll_run(run_id) |
| `authority_id` | uuid | no |  | wfo.wfo_payroll_authority(authority_id) |
| `paid_on` | date | no |  |  |
| `amount` | numeric(14, 2) | no |  |  |
| `reference_number` | text | no |  |  |
| `bank_account_note` | text | yes |  |  |
| `status` | text | no | 'recorded' |  |
| `void_reason` | text | yes |  |  |
| `created_at` | timestamptz | no | now() |  |
| `updated_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |
| `voided_at` | timestamptz | yes |  |  |
| `voided_by_auth_user_id` | uuid | yes |  |  |
| `currency_code` | char(3) | yes |  |  |

Constraints:
- `constraint wfo_payroll_statutory_payment_amount_check check (amount > 0)`
- `constraint wfo_payroll_statutory_payment_reference_check check (btrim(reference_number) <> '')`
- `constraint wfo_payroll_statutory_payment_status_check check (status in ('recorded', 'voided'))`

## `wfo.wfo_tax_form`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `tax_form_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `employee_id` | uuid | no |  | wfo.wfo_employee(employee_id) |
| `form_code` | text | no |  |  |
| `tax_year` | text | no |  |  |
| `origin` | text | no |  |  |
| `status` | text | no |  |  |
| `answers` | jsonb | yes |  |  |
| `object_path` | text | yes |  |  |
| `file_name` | text | yes |  |  |
| `file_size` | bigint | yes |  |  |
| `version` | integer | no | 1 |  |
| `supersedes_id` | uuid | yes |  | wfo.wfo_tax_form(tax_form_id) |
| `return_reason` | text | yes |  |  |
| `withdraw_reason` | text | yes |  |  |
| `submitted_at` | timestamptz | yes |  |  |
| `submitted_by_auth_user_id` | uuid | yes |  |  |
| `decided_at` | timestamptz | yes |  |  |
| `decided_by_auth_user_id` | uuid | yes |  |  |
| `issued_at` | timestamptz | yes |  |  |
| `issued_by_auth_user_id` | uuid | yes |  |  |
| `withdrawn_at` | timestamptz | yes |  |  |
| `withdrawn_by_auth_user_id` | uuid | yes |  |  |
| `created_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |
| `updated_at` | timestamptz | no | now() |  |
| `updated_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_tax_form_code_check check (form_code in ('IN_FORM16_A', 'IN_FORM16_B', 'IN_FORM12BA', 'IN_FORM12BB', 'US_W2', 'US_W4'))`
- `constraint wfo_tax_form_year_check check (tax_year ~ '^[0-9]{4}(-[0-9]{2})?$')`
- `constraint wfo_tax_form_version_check check (version >= 1)`
- `constraint wfo_tax_form_answers_check check (answers is null or (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 20000))`
- `constraint wfo_tax_form_kind_check check ( (form_code in ('IN_FORM12BB', 'US_W4') and origin = 'employee' and status in ('draft', 'submitted', 'returned', 'approved') and object_path is null) or (form_code in ('IN_FORM16_A', 'IN_FORM16_B', `
- `constraint wfo_tax_form_return_reason_check check (status <> 'returned' or nullif(btrim(return_reason), '') is not null)`
- `constraint wfo_tax_form_withdraw_reason_check check (status <> 'withdrawn' or nullif(btrim(withdraw_reason), '') is not null)`

## `wfo.wfo_tax_form_attachment`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `attachment_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `tax_form_id` | uuid | no |  | wfo.wfo_tax_form(tax_form_id) |
| `section` | text | no |  |  |
| `object_path` | text | no |  |  |
| `file_name` | text | no |  |  |
| `file_size` | bigint | yes |  |  |
| `created_at` | timestamptz | no | now() |  |
| `created_by_auth_user_id` | uuid | yes |  |  |

Constraints:
- `constraint wfo_tax_form_attachment_section_check check (section ~ '^[a-z0-9_]{1,40}$')`

## `wfo.wfo_tax_form_download_log`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `log_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `tax_form_id` | uuid | yes |  | wfo.wfo_tax_form(tax_form_id) |
| `attachment_id` | uuid | yes |  | wfo.wfo_tax_form_attachment(attachment_id) |
| `access` | text | no |  |  |
| `actor_auth_user_id` | uuid | no |  |  |
| `created_at` | timestamptz | no | now() |  |

## `wfo.wfo_tax_form_event`

Source: migration, proposal · RLS enabled: yes

| Column | Type | Null | Default | References |
|---|---|---|---|---|
| `event_id` (PK) | uuid | no | gen_random_uuid() |  |
| `organization_id` | bigint | no |  | admin.organization(organization_id) |
| `tax_form_id` | uuid | no |  | wfo.wfo_tax_form(tax_form_id) |
| `action` | text | no |  |  |
| `reason` | text | yes |  |  |
| `actor_auth_user_id` | uuid | yes |  |  |
| `created_at` | timestamptz | no | now() |  |

Constraints:
- `constraint wfo_tax_form_event_action_check check (action in ('uploaded', 'replaced', 'issued', 'withdrawn', 'saved', 'submitted', 'approved', 'returned', 'reopened', 'proof_added', 'proof_removed'))`
