use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, String};

fn setup() -> (Env, Address, Address, Address, Address) {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(PayrollAdvance, ());
    let admin = Address::generate(&env);
    let employer = Address::generate(&env);
    let employee = Address::generate(&env);

    (env, contract_id, admin, employer, employee)
}

fn text(env: &Env, value: &str) -> String {
    String::from_str(env, value)
}

fn initialize_protocol(
    client: &PayrollAdvanceClient<'_>,
    env: &Env,
    admin: &Address,
    employer: &Address,
) {
    client.initialize(admin, employer, &text(env, "Payroll Advance"), &5_000);
}

fn register_employee(
    client: &PayrollAdvanceClient<'_>,
    env: &Env,
    employer: &Address,
    employee: &Address,
) {
    client.register_employee(employer, employee, &1_000, &text(env, "USDC"));
    client.update_earned_wages(employer, employee, &800);
}

#[test]
fn initializes_protocol_config() {
    let (env, contract_id, admin, employer, _) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);

    let config = client.get_config();
    let stats = client.get_stats();

    assert_eq!(config.employer, employer);
    assert_eq!(config.max_advance_bps, 5_000);
    assert_eq!(stats.total_employees, 0);
    assert_eq!(stats.audit_records, 1);
}

#[test]
fn cannot_initialize_twice() {
    let (env, contract_id, admin, employer, _) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);

    assert!(client
        .try_initialize(&admin, &employer, &text(&env, "Again"), &5_000)
        .is_err());
}

#[test]
fn registers_employee_and_updates_earned_wages() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let record = client.get_employee(&employee);
    let stats = client.get_stats();

    assert_eq!(record.employee, employee);
    assert_eq!(record.salary_period_amount, 1_000);
    assert_eq!(record.earned_amount, 800);
    assert_eq!(record.outstanding_advance, 0);
    assert!(record.active);
    assert_eq!(stats.total_employees, 1);
}

#[test]
fn employee_requests_advance_within_limit() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &300, &text(&env, "medical bill"));
    let request = client.get_advance_request(&request_id);
    let stats = client.get_stats();

    assert_eq!(request.employee, employee);
    assert_eq!(request.requested_amount, 300);
    assert_eq!(request.status, STATUS_PENDING);
    assert_eq!(stats.pending_requests, 1);
    assert_eq!(stats.total_requested, 300);
}

#[test]
fn rejects_request_above_earned_wage_limit() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    assert!(client
        .try_request_advance(&employee, &700, &text(&env, "too high"))
        .is_err());
}

#[test]
fn employer_approves_pending_request() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &300, &text(&env, "rent deposit"));
    let request = client.approve_advance(&employer, &request_id, &250);
    let stats = client.get_stats();

    assert_eq!(request.status, STATUS_APPROVED);
    assert_eq!(request.approved_amount, 250);
    assert_eq!(stats.pending_requests, 0);
    assert_eq!(stats.approved_requests, 1);
    assert_eq!(stats.total_approved, 250);
}

#[test]
fn employer_rejects_pending_request() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &200, &text(&env, "travel"));
    let request = client.reject_advance(&employer, &request_id, &text(&env, "policy limit"));
    let stats = client.get_stats();

    assert_eq!(request.status, STATUS_REJECTED);
    assert_eq!(stats.pending_requests, 0);
    assert_eq!(stats.rejected_requests, 1);
}

#[test]
fn employee_cancels_pending_request() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &100, &text(&env, "small expense"));
    let request = client.cancel_request(&employee, &request_id, &text(&env, "not needed"));
    let stats = client.get_stats();

    assert_eq!(request.status, STATUS_CANCELLED);
    assert_eq!(stats.pending_requests, 0);
    assert_eq!(stats.cancelled_requests, 1);
}

#[test]
fn disburses_approved_advance_and_updates_outstanding() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &300, &text(&env, "family emergency"));
    client.approve_advance(&employer, &request_id, &250);

    let request = client.disburse_advance(&employer, &request_id, &text(&env, "stellar payout tx"));
    let employee_record = client.get_employee(&employee);
    let stats = client.get_stats();

    assert_eq!(request.status, STATUS_DISBURSED);
    assert_eq!(employee_record.outstanding_advance, 250);
    assert_eq!(stats.disbursed_requests, 1);
    assert_eq!(stats.total_disbursed, 250);
}

#[test]
fn recovers_advance_from_next_payroll() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &300, &text(&env, "apartment deposit"));
    client.approve_advance(&employer, &request_id, &250);
    client.disburse_advance(&employer, &request_id, &text(&env, "advance payout"));

    let request =
        client.recover_from_payroll(&employer, &request_id, &250, &text(&env, "payroll run 001"));
    let employee_record = client.get_employee(&employee);
    let stats = client.get_stats();

    assert_eq!(request.status, STATUS_RECOVERED);
    assert_eq!(request.recovered_amount, 250);
    assert_eq!(employee_record.outstanding_advance, 0);
    assert_eq!(employee_record.earned_amount, 550);
    assert_eq!(stats.recovered_requests, 1);
    assert_eq!(stats.total_recovered, 250);
}

#[test]
fn only_configured_employer_can_register_employee() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);
    let fake_employer = Address::generate(&env);

    initialize_protocol(&client, &env, &admin, &employer);

    assert!(client
        .try_register_employee(&fake_employer, &employee, &1_000, &text(&env, "USDC"))
        .is_err());
}

#[test]
fn cannot_disburse_before_approval() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &200, &text(&env, "pending request"));

    assert!(client
        .try_disburse_advance(&employer, &request_id, &text(&env, "too early"))
        .is_err());
}

#[test]
fn reads_audit_records() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &100, &text(&env, "audit check"));
    client.approve_advance(&employer, &request_id, &100);

    let audit_count = client.get_audit_count();
    let audit_record = client.get_audit_record(&audit_count);

    assert!(audit_count >= 4);
    assert_eq!(audit_record.request_id, request_id);
    assert_eq!(audit_record.amount, 100);
}

#[test]
fn tracks_protocol_stats_across_lifecycle() {
    let (env, contract_id, admin, employer, employee) = setup();
    let client = PayrollAdvanceClient::new(&env, &contract_id);

    initialize_protocol(&client, &env, &admin, &employer);
    register_employee(&client, &env, &employer, &employee);

    let request_id = client.request_advance(&employee, &300, &text(&env, "cash flow gap"));
    client.approve_advance(&employer, &request_id, &300);
    client.disburse_advance(&employer, &request_id, &text(&env, "payout"));
    client.recover_from_payroll(&employer, &request_id, &300, &text(&env, "payroll"));

    let stats = client.get_stats();

    assert_eq!(stats.total_employees, 1);
    assert_eq!(stats.total_requests, 1);
    assert_eq!(stats.pending_requests, 0);
    assert_eq!(stats.recovered_requests, 1);
    assert_eq!(stats.total_requested, 300);
    assert_eq!(stats.total_approved, 300);
    assert_eq!(stats.total_disbursed, 300);
    assert_eq!(stats.total_recovered, 300);
}
