# Contract Integration

This document explains how the React frontend maps to the Soroban smart contract.

## Integration files

- `frontend/src/contract.ts`
- `frontend/src/services/contract.ts`
- `frontend/src/App.tsx`
- `frontend/src/contractConfig.ts`

## Stellar SDK usage

The frontend integration layer imports:

- `@stellar/stellar-sdk`
- `@stellar/stellar-sdk/rpc`

The integration layer prepares Stellar RPC and Soroban contract invocation metadata through:

- `createPayrollRpcServer`
- `createPayrollContractClient`
- `buildPayrollContractOperation`
- `preparePayrollContractInvocation`
- `simulateContractAction`

## Function matching

| Contract function | Frontend mapping | Type | UI surface |
| --- | --- | --- | --- |
| initialize | initialize | write | Protocol setup |
| register_employee | register_employee | write | Employee onboarding panel |
| update_earned_wages | update_earned_wages | write | Payroll operations panel |
| request_advance | request_advance | write | Advance request workspace |
| approve_advance | approve_advance | write | Employer approval queue |
| reject_advance | reject_advance | write | Employer approval queue |
| cancel_request | cancel_request | write | Advance request workspace |
| disburse_advance | disburse_advance | write | Disbursement panel |
| recover_from_payroll | recover_from_payroll | write | Payroll recovery panel |
| get_employee | get_employee | read | Employee dashboard |
| get_advance_request | get_advance_request | read | Request lifecycle cards |
| get_audit_record | get_audit_record | read | Activity feed |
| get_audit_count | get_audit_count | read | Metrics cards |
| get_stats | get_stats | read | Metrics cards |
| get_config | get_config | read | Contract runtime card |

## Data flow

1. `App.tsx` renders the wallet flow, action workspace, payroll records, request lifecycle, feedback, wallet interaction proof, and analytics.
2. `frontend/src/services/contract.ts` exports the frontend contract integration layer.
3. `frontend/src/contract.ts` maps all contract methods from `contracts/payroll_advance/src/lib.rs`.
4. `frontend/src/contractConfig.ts` stores network, RPC URL, explorer URL, and deployed contract ID.
5. After deployment, `contractId` must be updated from `UPDATE_AFTER_DEPLOY` to the deployed Stellar Testnet contract ID.