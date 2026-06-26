import { CONTRACT_CONFIG } from "../contractConfig";

export type ContractFunctionType = "read" | "write";

export type ContractFunctionName =
  | "initialize"
  | "register_employee"
  | "update_earned_wages"
  | "request_advance"
  | "approve_advance"
  | "reject_advance"
  | "cancel_request"
  | "disburse_advance"
  | "recover_from_payroll"
  | "get_employee"
  | "get_advance_request"
  | "get_audit_record"
  | "get_audit_count"
  | "get_stats"
  | "get_config";

export type ContractFunction = {
  name: ContractFunctionName;
  label: string;
  type: ContractFunctionType;
  role: string;
  description: string;
};

export type ProtocolStats = {
  totalEmployees: number;
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  disbursedRequests: number;
  recoveredRequests: number;
  totalDisbursed: number;
  totalRecovered: number;
  auditRecords: number;
};

export type EmployeeRecord = {
  employee: string;
  salaryAsset: string;
  salaryPeriodAmount: number;
  earnedAmount: number;
  outstandingAdvance: number;
  active: boolean;
};

export type AdvanceRequest = {
  requestId: number;
  employee: string;
  requestedAmount: number;
  approvedAmount: number;
  recoveredAmount: number;
  status: "Pending" | "Approved" | "Rejected" | "Disbursed" | "Recovered" | "Cancelled";
  memo: string;
};

export type ContractActionResult = {
  functionName: ContractFunctionName;
  txHash: string;
  message: string;
  timestamp: string;
};

export const CONTRACT_FUNCTIONS: ContractFunction[] = [
  {
    name: "initialize",
    label: "Initialize protocol",
    type: "write",
    role: "Admin",
    description: "Creates employer config, max advance policy, and initial protocol stats."
  },
  {
    name: "register_employee",
    label: "Register employee",
    type: "write",
    role: "Employer",
    description: "Adds an employee salary record controlled by the configured employer."
  },
  {
    name: "update_earned_wages",
    label: "Update earned wages",
    type: "write",
    role: "Employer",
    description: "Updates earned but unpaid salary for an employee."
  },
  {
    name: "request_advance",
    label: "Request advance",
    type: "write",
    role: "Employee",
    description: "Lets an employee request a portion of earned wages before payday."
  },
  {
    name: "approve_advance",
    label: "Approve advance",
    type: "write",
    role: "Employer",
    description: "Approves a pending request with an employer-controlled amount."
  },
  {
    name: "reject_advance",
    label: "Reject advance",
    type: "write",
    role: "Employer",
    description: "Rejects a pending request with a reason."
  },
  {
    name: "cancel_request",
    label: "Cancel request",
    type: "write",
    role: "Employee",
    description: "Lets the employee cancel a pending request."
  },
  {
    name: "disburse_advance",
    label: "Disburse advance",
    type: "write",
    role: "Employer",
    description: "Marks an approved advance as paid out."
  },
  {
    name: "recover_from_payroll",
    label: "Recover from payroll",
    type: "write",
    role: "Employer",
    description: "Recovers a disbursed advance from the next payroll run."
  },
  {
    name: "get_employee",
    label: "Read employee",
    type: "read",
    role: "Viewer",
    description: "Reads one employee salary and outstanding advance record."
  },
  {
    name: "get_advance_request",
    label: "Read advance request",
    type: "read",
    role: "Viewer",
    description: "Reads one advance request by ID."
  },
  {
    name: "get_audit_record",
    label: "Read audit record",
    type: "read",
    role: "Viewer",
    description: "Reads one audit record by ID."
  },
  {
    name: "get_audit_count",
    label: "Read audit count",
    type: "read",
    role: "Viewer",
    description: "Reads the total audit record count."
  },
  {
    name: "get_stats",
    label: "Read stats",
    type: "read",
    role: "Viewer",
    description: "Reads protocol-level payroll advance metrics."
  },
  {
    name: "get_config",
    label: "Read config",
    type: "read",
    role: "Viewer",
    description: "Reads employer config and max advance policy."
  }
];

export const MOCK_STATS: ProtocolStats = {
  totalEmployees: 32,
  totalRequests: 58,
  pendingRequests: 9,
  approvedRequests: 7,
  disbursedRequests: 15,
  recoveredRequests: 22,
  totalDisbursed: 28750,
  totalRecovered: 20100,
  auditRecords: 144
};

export const MOCK_EMPLOYEES: EmployeeRecord[] = [
  {
    employee: "GEMP...ANNA",
    salaryAsset: "USDC",
    salaryPeriodAmount: 3200,
    earnedAmount: 1800,
    outstandingAdvance: 450,
    active: true
  },
  {
    employee: "GEMP...MINH",
    salaryAsset: "USDC",
    salaryPeriodAmount: 2400,
    earnedAmount: 1200,
    outstandingAdvance: 0,
    active: true
  },
  {
    employee: "GEMP...LINA",
    salaryAsset: "USDC",
    salaryPeriodAmount: 4100,
    earnedAmount: 2700,
    outstandingAdvance: 900,
    active: true
  }
];

export const MOCK_ADVANCES: AdvanceRequest[] = [
  {
    requestId: 1,
    employee: "GEMP...ANNA",
    requestedAmount: 500,
    approvedAmount: 450,
    recoveredAmount: 0,
    status: "Disbursed",
    memo: "Medical bill"
  },
  {
    requestId: 2,
    employee: "GEMP...MINH",
    requestedAmount: 300,
    approvedAmount: 0,
    recoveredAmount: 0,
    status: "Pending",
    memo: "Apartment deposit"
  },
  {
    requestId: 3,
    employee: "GEMP...LINA",
    requestedAmount: 900,
    approvedAmount: 900,
    recoveredAmount: 900,
    status: "Recovered",
    memo: "Family emergency"
  }
];

export function calculateAdvanceLimit(
  earnedAmount: number,
  outstandingAdvance: number,
  maxAdvanceBps: number
) {
  const available = Math.max(0, earnedAmount - outstandingAdvance);
  return Math.floor((available * maxAdvanceBps) / 10000);
}

export function getContractExplorerUrl() {
  if (CONTRACT_CONFIG.contractId === "UPDATE_AFTER_DEPLOY") {
    return CONTRACT_CONFIG.explorerBaseUrl;
  }

  return `${CONTRACT_CONFIG.explorerBaseUrl}/contract/${CONTRACT_CONFIG.contractId}`;
}

export async function simulateContractAction(
  functionName: ContractFunctionName
): Promise<ContractActionResult> {
  await new Promise((resolve) => globalThis.setTimeout(resolve, 320));

  const txHash = `mock-${functionName}-${Date.now().toString(16)}`;

  return {
    functionName,
    txHash,
    message: `${functionName} prepared for Stellar Testnet transaction flow.`,
    timestamp: new Date().toISOString()
  };
}