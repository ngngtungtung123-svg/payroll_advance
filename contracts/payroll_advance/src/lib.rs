#![no_std]
#![allow(deprecated)]

use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short, Address, Env, String,
};

const BPS_DENOMINATOR: i128 = 10_000;

const STATUS_PENDING: u32 = 1;
const STATUS_APPROVED: u32 = 2;
const STATUS_REJECTED: u32 = 3;
const STATUS_DISBURSED: u32 = 4;
const STATUS_RECOVERED: u32 = 5;
const STATUS_CANCELLED: u32 = 6;

#[contracttype]
#[derive(Clone)]
pub struct PlatformConfig {
    pub admin: Address,
    pub employer: Address,
    pub protocol_name: String,
    pub max_advance_bps: u32,
    pub initialized_at: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct EmployeeRecord {
    pub employee: Address,
    pub salary_asset: String,
    pub salary_period_amount: i128,
    pub earned_amount: i128,
    pub outstanding_advance: i128,
    pub active: bool,
    pub registered_at: u64,
    pub updated_at: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct AdvanceRequest {
    pub request_id: u64,
    pub employee: Address,
    pub requested_amount: i128,
    pub approved_amount: i128,
    pub recovered_amount: i128,
    pub status: u32,
    pub memo: String,
    pub requested_at: u64,
    pub updated_at: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct AuditRecord {
    pub record_id: u64,
    pub request_id: u64,
    pub action: String,
    pub actor: Address,
    pub amount: i128,
    pub note: String,
    pub timestamp: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct ProtocolStats {
    pub total_employees: u64,
    pub total_requests: u64,
    pub pending_requests: u32,
    pub approved_requests: u32,
    pub disbursed_requests: u32,
    pub recovered_requests: u32,
    pub rejected_requests: u32,
    pub cancelled_requests: u32,
    pub total_requested: i128,
    pub total_approved: i128,
    pub total_disbursed: i128,
    pub total_recovered: i128,
    pub audit_records: u64,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Config,
    Employee(Address),
    Advance(u64),
    Audit(u64),
    Stats,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum PayrollError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    InvalidConfig = 3,
    EmployeeAlreadyRegistered = 4,
    EmployeeNotFound = 5,
    EmployeeInactive = 6,
    InvalidAmount = 7,
    AdvanceLimitExceeded = 8,
    RequestNotFound = 9,
    RequestNotPending = 10,
    RequestNotApproved = 11,
    RequestNotDisbursed = 12,
    Unauthorized = 13,
    AlreadyRecovered = 14,
}

#[contract]
pub struct PayrollAdvance;

#[contractimpl]
impl PayrollAdvance {
    pub fn initialize(
        env: Env,
        admin: Address,
        employer: Address,
        protocol_name: String,
        max_advance_bps: u32,
    ) -> Result<(), PayrollError> {
        if env.storage().persistent().has(&DataKey::Config) {
            return Err(PayrollError::AlreadyInitialized);
        }

        if max_advance_bps == 0 || max_advance_bps > 10_000 {
            return Err(PayrollError::InvalidConfig);
        }

        admin.require_auth();

        let config = PlatformConfig {
            admin: admin.clone(),
            employer: employer.clone(),
            protocol_name,
            max_advance_bps,
            initialized_at: env.ledger().timestamp(),
        };

        let stats = ProtocolStats {
            total_employees: 0,
            total_requests: 0,
            pending_requests: 0,
            approved_requests: 0,
            disbursed_requests: 0,
            recovered_requests: 0,
            rejected_requests: 0,
            cancelled_requests: 0,
            total_requested: 0,
            total_approved: 0,
            total_disbursed: 0,
            total_recovered: 0,
            audit_records: 0,
        };

        env.storage().persistent().set(&DataKey::Config, &config);
        env.storage().persistent().set(&DataKey::Stats, &stats);

        Self::write_audit(
            &env,
            0,
            Self::text(&env, "initialize"),
            admin.clone(),
            0,
            Self::text(&env, "protocol initialized"),
        );

        env.events().publish((symbol_short!("init"),), employer);

        Ok(())
    }

    pub fn register_employee(
        env: Env,
        employer: Address,
        employee: Address,
        salary_period_amount: i128,
        salary_asset: String,
    ) -> Result<EmployeeRecord, PayrollError> {
        Self::require_employer(&env, &employer)?;

        if salary_period_amount <= 0 {
            return Err(PayrollError::InvalidAmount);
        }

        let employee_key = DataKey::Employee(employee.clone());

        if env.storage().persistent().has(&employee_key) {
            return Err(PayrollError::EmployeeAlreadyRegistered);
        }

        let record = EmployeeRecord {
            employee: employee.clone(),
            salary_asset,
            salary_period_amount,
            earned_amount: 0,
            outstanding_advance: 0,
            active: true,
            registered_at: env.ledger().timestamp(),
            updated_at: env.ledger().timestamp(),
        };

        env.storage().persistent().set(&employee_key, &record);

        let mut stats = Self::read_stats(&env);
        stats.total_employees += 1;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            0,
            Self::text(&env, "register_employee"),
            employer.clone(),
            salary_period_amount,
            Self::text(&env, "employee registered"),
        );

        env.events().publish((symbol_short!("reg_emp"),), employee);

        Ok(record)
    }

    pub fn update_earned_wages(
        env: Env,
        employer: Address,
        employee: Address,
        earned_amount: i128,
    ) -> Result<EmployeeRecord, PayrollError> {
        Self::require_employer(&env, &employer)?;

        if earned_amount < 0 {
            return Err(PayrollError::InvalidAmount);
        }

        let mut record = Self::read_employee(&env, &employee)?;

        if !record.active {
            return Err(PayrollError::EmployeeInactive);
        }

        record.earned_amount = earned_amount;
        record.updated_at = env.ledger().timestamp();

        env.storage()
            .persistent()
            .set(&DataKey::Employee(employee.clone()), &record);

        Self::write_audit(
            &env,
            0,
            Self::text(&env, "update_wages"),
            employer.clone(),
            earned_amount,
            Self::text(&env, "earned wages updated"),
        );

        env.events().publish((symbol_short!("wages"),), employee);

        Ok(record)
    }

    pub fn request_advance(
        env: Env,
        employee: Address,
        requested_amount: i128,
        memo: String,
    ) -> Result<u64, PayrollError> {
        employee.require_auth();

        if requested_amount <= 0 {
            return Err(PayrollError::InvalidAmount);
        }

        let config = Self::read_config(&env)?;
        let record = Self::read_employee(&env, &employee)?;

        if !record.active {
            return Err(PayrollError::EmployeeInactive);
        }

        let max_allowed = Self::max_advance_amount(&record, &config);

        if requested_amount > max_allowed {
            return Err(PayrollError::AdvanceLimitExceeded);
        }

        let mut stats = Self::read_stats(&env);
        let request_id = stats.total_requests + 1;

        let request = AdvanceRequest {
            request_id,
            employee: employee.clone(),
            requested_amount,
            approved_amount: 0,
            recovered_amount: 0,
            status: STATUS_PENDING,
            memo,
            requested_at: env.ledger().timestamp(),
            updated_at: env.ledger().timestamp(),
        };

        stats.total_requests = request_id;
        stats.pending_requests += 1;
        stats.total_requested += requested_amount;

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "request"),
            employee.clone(),
            requested_amount,
            Self::text(&env, "advance requested"),
        );

        env.events()
            .publish((symbol_short!("request"), request_id), employee);

        Ok(request_id)
    }

    pub fn approve_advance(
        env: Env,
        employer: Address,
        request_id: u64,
        approved_amount: i128,
    ) -> Result<AdvanceRequest, PayrollError> {
        let config = Self::require_employer(&env, &employer)?;

        if approved_amount <= 0 {
            return Err(PayrollError::InvalidAmount);
        }

        let mut request = Self::read_request(&env, request_id)?;

        if request.status != STATUS_PENDING {
            return Err(PayrollError::RequestNotPending);
        }

        if approved_amount > request.requested_amount {
            return Err(PayrollError::InvalidAmount);
        }

        let employee_record = Self::read_employee(&env, &request.employee)?;
        let max_allowed = Self::max_advance_amount(&employee_record, &config);

        if approved_amount > max_allowed {
            return Err(PayrollError::AdvanceLimitExceeded);
        }

        request.approved_amount = approved_amount;
        request.status = STATUS_APPROVED;
        request.updated_at = env.ledger().timestamp();

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        let mut stats = Self::read_stats(&env);
        stats.pending_requests = stats.pending_requests.saturating_sub(1);
        stats.approved_requests += 1;
        stats.total_approved += approved_amount;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "approve"),
            employer.clone(),
            approved_amount,
            Self::text(&env, "advance approved"),
        );

        env.events()
            .publish((symbol_short!("approve"), request_id), employer);

        Ok(request)
    }

    pub fn reject_advance(
        env: Env,
        employer: Address,
        request_id: u64,
        reason: String,
    ) -> Result<AdvanceRequest, PayrollError> {
        Self::require_employer(&env, &employer)?;

        let mut request = Self::read_request(&env, request_id)?;

        if request.status != STATUS_PENDING {
            return Err(PayrollError::RequestNotPending);
        }

        request.status = STATUS_REJECTED;
        request.updated_at = env.ledger().timestamp();

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        let mut stats = Self::read_stats(&env);
        stats.pending_requests = stats.pending_requests.saturating_sub(1);
        stats.rejected_requests += 1;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "reject"),
            employer.clone(),
            0,
            reason,
        );

        env.events()
            .publish((symbol_short!("reject"), request_id), employer);

        Ok(request)
    }

    pub fn cancel_request(
        env: Env,
        employee: Address,
        request_id: u64,
        reason: String,
    ) -> Result<AdvanceRequest, PayrollError> {
        employee.require_auth();

        let mut request = Self::read_request(&env, request_id)?;

        if request.employee != employee {
            return Err(PayrollError::Unauthorized);
        }

        if request.status != STATUS_PENDING {
            return Err(PayrollError::RequestNotPending);
        }

        request.status = STATUS_CANCELLED;
        request.updated_at = env.ledger().timestamp();

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        let mut stats = Self::read_stats(&env);
        stats.pending_requests = stats.pending_requests.saturating_sub(1);
        stats.cancelled_requests += 1;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "cancel"),
            employee.clone(),
            0,
            reason,
        );

        env.events()
            .publish((symbol_short!("cancel"), request_id), employee);

        Ok(request)
    }

    pub fn disburse_advance(
        env: Env,
        employer: Address,
        request_id: u64,
        payout_reference: String,
    ) -> Result<AdvanceRequest, PayrollError> {
        Self::require_employer(&env, &employer)?;

        let mut request = Self::read_request(&env, request_id)?;

        if request.status != STATUS_APPROVED {
            return Err(PayrollError::RequestNotApproved);
        }

        let mut employee_record = Self::read_employee(&env, &request.employee)?;
        employee_record.outstanding_advance += request.approved_amount;
        employee_record.updated_at = env.ledger().timestamp();

        request.status = STATUS_DISBURSED;
        request.updated_at = env.ledger().timestamp();

        env.storage().persistent().set(
            &DataKey::Employee(request.employee.clone()),
            &employee_record,
        );

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        let mut stats = Self::read_stats(&env);
        stats.approved_requests = stats.approved_requests.saturating_sub(1);
        stats.disbursed_requests += 1;
        stats.total_disbursed += request.approved_amount;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "disburse"),
            employer.clone(),
            request.approved_amount,
            payout_reference,
        );

        env.events()
            .publish((symbol_short!("pay_out"), request_id), employer);

        Ok(request)
    }

    pub fn recover_from_payroll(
        env: Env,
        employer: Address,
        request_id: u64,
        payroll_amount: i128,
        payroll_reference: String,
    ) -> Result<AdvanceRequest, PayrollError> {
        Self::require_employer(&env, &employer)?;

        if payroll_amount <= 0 {
            return Err(PayrollError::InvalidAmount);
        }

        let mut request = Self::read_request(&env, request_id)?;

        if request.status == STATUS_RECOVERED {
            return Err(PayrollError::AlreadyRecovered);
        }

        if request.status != STATUS_DISBURSED {
            return Err(PayrollError::RequestNotDisbursed);
        }

        let outstanding_for_request = request.approved_amount - request.recovered_amount;

        if payroll_amount < outstanding_for_request {
            return Err(PayrollError::InvalidAmount);
        }

        let mut employee_record = Self::read_employee(&env, &request.employee)?;

        employee_record.outstanding_advance = employee_record
            .outstanding_advance
            .saturating_sub(outstanding_for_request);

        employee_record.earned_amount = employee_record
            .earned_amount
            .saturating_sub(outstanding_for_request);

        employee_record.updated_at = env.ledger().timestamp();

        request.recovered_amount = request.approved_amount;
        request.status = STATUS_RECOVERED;
        request.updated_at = env.ledger().timestamp();

        env.storage().persistent().set(
            &DataKey::Employee(request.employee.clone()),
            &employee_record,
        );

        env.storage()
            .persistent()
            .set(&DataKey::Advance(request_id), &request);

        let mut stats = Self::read_stats(&env);
        stats.disbursed_requests = stats.disbursed_requests.saturating_sub(1);
        stats.recovered_requests += 1;
        stats.total_recovered += outstanding_for_request;
        Self::save_stats(&env, &stats);

        Self::write_audit(
            &env,
            request_id,
            Self::text(&env, "recover"),
            employer.clone(),
            outstanding_for_request,
            payroll_reference,
        );

        env.events()
            .publish((symbol_short!("recover"), request_id), employer);

        Ok(request)
    }

    pub fn get_employee(env: Env, employee: Address) -> Result<EmployeeRecord, PayrollError> {
        Self::read_employee(&env, &employee)
    }

    pub fn get_advance_request(env: Env, request_id: u64) -> Result<AdvanceRequest, PayrollError> {
        Self::read_request(&env, request_id)
    }

    pub fn get_audit_record(env: Env, record_id: u64) -> Result<AuditRecord, PayrollError> {
        env.storage()
            .persistent()
            .get(&DataKey::Audit(record_id))
            .ok_or(PayrollError::RequestNotFound)
    }

    pub fn get_audit_count(env: Env) -> u64 {
        Self::read_stats(&env).audit_records
    }

    pub fn get_stats(env: Env) -> ProtocolStats {
        Self::read_stats(&env)
    }

    pub fn get_config(env: Env) -> Result<PlatformConfig, PayrollError> {
        Self::read_config(&env)
    }

    fn read_config(env: &Env) -> Result<PlatformConfig, PayrollError> {
        env.storage()
            .persistent()
            .get(&DataKey::Config)
            .ok_or(PayrollError::NotInitialized)
    }

    fn read_stats(env: &Env) -> ProtocolStats {
        env.storage()
            .persistent()
            .get(&DataKey::Stats)
            .unwrap_or(ProtocolStats {
                total_employees: 0,
                total_requests: 0,
                pending_requests: 0,
                approved_requests: 0,
                disbursed_requests: 0,
                recovered_requests: 0,
                rejected_requests: 0,
                cancelled_requests: 0,
                total_requested: 0,
                total_approved: 0,
                total_disbursed: 0,
                total_recovered: 0,
                audit_records: 0,
            })
    }

    fn save_stats(env: &Env, stats: &ProtocolStats) {
        env.storage().persistent().set(&DataKey::Stats, stats);
    }

    fn read_employee(env: &Env, employee: &Address) -> Result<EmployeeRecord, PayrollError> {
        env.storage()
            .persistent()
            .get(&DataKey::Employee(employee.clone()))
            .ok_or(PayrollError::EmployeeNotFound)
    }

    fn read_request(env: &Env, request_id: u64) -> Result<AdvanceRequest, PayrollError> {
        env.storage()
            .persistent()
            .get(&DataKey::Advance(request_id))
            .ok_or(PayrollError::RequestNotFound)
    }

    fn require_employer(env: &Env, employer: &Address) -> Result<PlatformConfig, PayrollError> {
        let config = Self::read_config(env)?;

        if config.employer != *employer {
            return Err(PayrollError::Unauthorized);
        }

        employer.require_auth();

        Ok(config)
    }

    fn available_earned_amount(employee: &EmployeeRecord) -> i128 {
        if employee.earned_amount <= employee.outstanding_advance {
            0
        } else {
            employee.earned_amount - employee.outstanding_advance
        }
    }

    fn max_advance_amount(employee: &EmployeeRecord, config: &PlatformConfig) -> i128 {
        let available = Self::available_earned_amount(employee);
        available * i128::from(config.max_advance_bps) / BPS_DENOMINATOR
    }

    fn write_audit(
        env: &Env,
        request_id: u64,
        action: String,
        actor: Address,
        amount: i128,
        note: String,
    ) {
        let mut stats = Self::read_stats(env);
        let record_id = stats.audit_records + 1;

        let record = AuditRecord {
            record_id,
            request_id,
            action,
            actor,
            amount,
            note,
            timestamp: env.ledger().timestamp(),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Audit(record_id), &record);

        stats.audit_records = record_id;
        Self::save_stats(env, &stats);
    }

    fn text(env: &Env, value: &str) -> String {
        String::from_str(env, value)
    }
}

#[cfg(test)]
mod test;
