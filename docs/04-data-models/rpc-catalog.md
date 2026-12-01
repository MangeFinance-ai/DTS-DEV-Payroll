# RPC and function catalog — DTS-DEV-Payroll (generated)

Neither source proves a function is live in DEV: check before wiring. Identity and organization come from the session, never from arguments.

| Function | Arguments | Returns | Privileges | Source |
|---|---|---|---|---|
| `mfin.fn_mfin_guard_payroll_posting_line` |  | trigger |  | proposal |
| `mfin.fn_mfin_guard_payroll_run_posting` |  | trigger | DELETE | proposal |
| `mfin.fn_mfin_payroll_account_map_guard` |  | trigger | DELETE, UPDATE | proposal |
| `mfin.fn_mfin_payroll_account_map_list` | p_legal_entity_id uuid | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_account_map_readiness` | p_legal_entity_id uuid | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_account_map_save` | p_legal_entity_id uuid, p_payload jsonb | jsonb | UPDATE | proposal |
| `mfin.fn_mfin_payroll_account_refusal` | p_account_id uuid, p_legal_entity_id uuid, p_role_code text | text |  | proposal |
| `mfin.fn_mfin_payroll_build_lines` | p_run_id uuid | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_exclude_run` | p_run_id uuid, p_reason text | jsonb | APPROVE | proposal |
| `mfin.fn_mfin_payroll_integration_errors` | p_organization_id bigint, p_payroll_month date default null | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_legal_entities` |  | jsonb | READ | proposal |
| `mfin.fn_mfin_payroll_post_check` | p_run_id uuid, p_posting_date date, p_reason text | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_post_preview` | p_run_id uuid, p_posting_date date default null, p_detail boolean default false | jsonb |  | proposal |
| `mfin.fn_mfin_payroll_post_run` | p_run_id uuid, p_posting_date date default null, p_reason text default null | jsonb | APPROVE | proposal |
| `mfin.fn_mfin_payroll_reverse_posting` | p_run_id uuid, p_reversal_date date, p_reason text | jsonb | DELETE | proposal |
| `mfin.fn_mfin_payroll_run_is_posted` | p_run_id uuid | boolean |  | proposal |
| `mfin.fn_mfin_payroll_runs` | p_payroll_month date default null | jsonb |  | proposal |
| `wfo.check_payslip_lock` |  | trigger | DELETE | proposal |
| `wfo.fn_benefit_enrollment_save` | p_employee_id uuid, p_replaces uuid, p_payload jsonb | jsonb | CREATE, UPDATE | proposal |
| `wfo.fn_benefit_enrollments_list` | p_employee_id uuid, p_include_history boolean default false | jsonb | READ | proposal |
| `wfo.fn_compensation_dashboard` | p_organization_id bigint, p_legal_entity uuid default null | jsonb | READ | proposal |
| `wfo.fn_employee_benefits_summary` | p_organization_id bigint, p_employee_id uuid | jsonb | READ | proposal |
| `wfo.fn_employee_compensation_get` | p_organization_id bigint, p_employee_id uuid, p_as_of date default current_date | jsonb | READ | proposal |
| `wfo.fn_employee_compensation_history` | p_organization_id bigint, p_employee_id uuid | jsonb | READ | proposal |
| `wfo.fn_employee_compensation_save` | p_organization_id bigint, p_employee_id uuid, p_changes jsonb, p_effective_from date, p_reason text | jsonb | CREATE, UPDATE | proposal |
| `wfo.fn_my_payslip_detail` | p_payslip_id uuid | jsonb | READ | proposal |
| `wfo.fn_my_payslips` |  | jsonb | READ | proposal |
| `wfo.fn_payroll_bank_sheet` | p_run_id uuid | jsonb | EXPORT, READ | migration, proposal |
| `wfo.fn_payroll_home_summary` | p_organization_id bigint | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_readiness` | p_organization_id bigint, p_payroll_month date | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_register` | p_run_id uuid | jsonb | EXPORT | migration, proposal |
| `wfo.fn_payroll_report_deduction_summary` | p_run_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_department_cost` | p_run_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_pay_history` | p_employee_id uuid default null | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_payslip_status` | p_run_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_run_audit` | p_run_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_runs` | p_organization_id bigint | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_report_variance` | p_run_id uuid, p_threshold numeric default 10 | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_run_roll_status` | p_run_id uuid | void |  | migration, proposal |
| `wfo.fn_payroll_selected_payslips_check` | p_run_id uuid, p_payslip_ids uuid[], p_privilege text | wfo.wfo_payroll_run |  | migration, proposal |
| `wfo.fn_payroll_setup_step_codes` |  | table (step_code text, step_position integer, title text) |  | migration, proposal |
| `wfo.fn_payroll_setup_summary` | p_organization_id bigint | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_statutory_obligations` | p_organization_id bigint, p_due_soon_days integer default 10 | jsonb | READ | migration, proposal |
| `wfo.fn_payroll_statutory_payment_sheet` | p_organization_id bigint, p_authority_id uuid, p_from date, p_to date | jsonb | EXPORT, READ | migration, proposal |
| `wfo.fn_payroll_statutory_record_filing` | p_organization_id bigint, p_authority_id uuid, p_payload jsonb | jsonb | UPDATE | migration, proposal |
| `wfo.fn_payroll_statutory_record_payment` | p_organization_id bigint, p_run_id uuid, p_authority_id uuid, p_payload jsonb | jsonb | UPDATE | migration, proposal |
| `wfo.fn_payroll_statutory_save_authority` | p_organization_id bigint, p_authority_id uuid, p_payload jsonb | jsonb | CREATE, UPDATE | migration, proposal |
| `wfo.fn_payroll_statutory_void` | p_organization_id bigint, p_kind text, p_id uuid, p_reason text | jsonb | UPDATE | migration, proposal |
| `wfo.fn_payslip_access` | p_payslip_id uuid, p_for_download boolean | text | READ | migration, proposal |
| `wfo.fn_payslip_document` | p_payslip_id uuid, p_download boolean DEFAULT false, p_template_id uuid DEFAULT NULL | jsonb |  | migration, proposal |
| `wfo.fn_payslip_publish_core` | p_payslip_id uuid | wfo.wfo_payslip |  | migration, proposal |
| `wfo.fn_payslip_recalc` | p_payslip_id uuid | void |  | migration, proposal |
| `wfo.fn_payslip_templates` | p_payslip_id uuid | jsonb |  | migration, proposal |
| `wfo.fn_rpt_comp_payslip_rows` | p_org bigint, p_scope text, p_caller uuid, p_filters jsonb, p_from date, p_to date | table (employee_id uuid, department_id uuid, currency_code t |  | proposal |
| `wfo.fn_rpt_compensation` | p_filters jsonb default '{}'::jsonb | jsonb |  | proposal |
| `wfo.fn_rpt_compensation_core` | p_org bigint, p_scope text, p_caller uuid, p_filters jsonb | jsonb |  | proposal |
| `wfo.fn_tax_form_check_code_year` | p_org bigint, p_code text, p_year text | void |  | migration, proposal |
| `wfo.fn_tax_form_check_ids` | p_ids uuid[] | void |  | migration, proposal |
| `wfo.fn_tax_form_country` | p_org bigint | text |  | migration, proposal |
| `wfo.fn_tax_form_json` | p wfo.wfo_tax_form | jsonb |  | migration, proposal |
| `wfo.fn_tax_form_log` | p_form uuid, p_org bigint, p_action text, p_reason text | void |  | migration, proposal |
| `wfo.fn_tax_form_object_readable` | p_name text | boolean |  | migration, proposal |
| `wfo.fn_tax_form_object_writable` | p_name text | boolean | CREATE, UPDATE | migration, proposal |
| `wfo.fn_tax_form_session` |  | bigint |  | migration, proposal |
| `wfo.fn_wfo_add_payslip_line` | p_payslip_id uuid, p_kind text, p_type text, p_label text, p_amount numeric | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_approve_payroll_run` | p_run_id uuid | wfo.wfo_payroll_run | APPROVE | migration, proposal |
| `wfo.fn_wfo_approve_payslip` | p_payslip_id uuid | wfo.wfo_payslip | APPROVE | migration, proposal |
| `wfo.fn_wfo_approve_payslips` | p_run_id uuid, p_payslip_ids uuid[] | jsonb | APPROVE | migration, proposal |
| `wfo.fn_wfo_benefit_enrollment_immutable` |  | trigger |  | proposal |
| `wfo.fn_wfo_cancel_payroll_run` | p_run_id uuid | wfo.wfo_payroll_run | DELETE | migration, proposal |
| `wfo.fn_wfo_compensation_change_immutable` |  | trigger |  | proposal |
| `wfo.fn_wfo_compensation_currency_guard` |  | trigger |  | proposal |
| `wfo.fn_wfo_compensation_history` |  | trigger |  | proposal |
| `wfo.fn_wfo_generate_payroll_run` | p_organization_id bigint, p_payroll_month date | wfo.wfo_payroll_run |  | migration, proposal |
| `wfo.fn_wfo_generate_payroll_run_for_entity` | p_organization_id bigint, p_payroll_month date, p_legal_entity_id uuid | wfo.wfo_payroll_run | CREATE | proposal |
| `wfo.fn_wfo_issue_tax_forms` | p_ids uuid[] | jsonb |  | migration, proposal |
| `wfo.fn_wfo_my_tax_forms` |  | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_payroll_calendar_periods` | p_organization_id bigint, p_from date, p_count integer | table (period_start date, period_end date, cutoff_date date, | READ | migration, proposal |
| `wfo.fn_wfo_payroll_run_detail` | p_run_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_payroll_runs` | p_organization_id bigint | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_payroll_setup_steps` | p_organization_id bigint | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_payslip_detail` | p_payslip_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_publish_payroll_run` | p_run_id uuid | wfo.wfo_payroll_run |  | migration, proposal |
| `wfo.fn_wfo_publish_payslip` | p_payslip_id uuid | wfo.wfo_payslip |  | migration, proposal |
| `wfo.fn_wfo_publish_payslips` | p_run_id uuid, p_payslip_ids uuid[] | jsonb |  | migration, proposal |
| `wfo.fn_wfo_register_generated_tax_form` | p_payload jsonb | jsonb |  | migration, proposal |
| `wfo.fn_wfo_register_tax_form_proof` | p_payload jsonb | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_register_tax_form_upload` | p_payload jsonb | jsonb | CREATE | migration, proposal |
| `wfo.fn_wfo_remove_payslip_line` | p_kind text, p_line_id uuid | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_remove_tax_form_proof` | p_attachment_id uuid | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_save_payroll_calendar` | p_organization_id bigint, p_payload jsonb | jsonb | CREATE, UPDATE | migration, proposal |
| `wfo.fn_wfo_set_employee_compensation` | p_employee_id uuid, p_effective_from date, p_reason text, p_lines jsonb | jsonb |  | migration, proposal |
| `wfo.fn_wfo_set_payroll_setup_step` | p_organization_id bigint, p_step_code text, p_complete boolean | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_set_payslip_line` | p_kind text, p_line_id uuid, p_amount numeric | jsonb | UPDATE | migration, proposal |
| `wfo.fn_wfo_tax_form_detail` | p_tax_form_id uuid | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_tax_form_file` | p_kind text, p_id uuid | jsonb |  | migration, proposal |
| `wfo.fn_wfo_tax_form_statement` | p_employee_id uuid, p_tax_year text | jsonb | CREATE | migration, proposal |
| `wfo.fn_wfo_tax_forms` | p_tax_year text | jsonb | READ | migration, proposal |
| `wfo.fn_wfo_withdraw_tax_forms` | p_ids uuid[], p_reason text | jsonb |  | migration, proposal |
