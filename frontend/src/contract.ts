import { Contract, Networks, nativeToScVal } from "@stellar/stellar-sdk";
import { Server as StellarRpcServer } from "@stellar/stellar-sdk/rpc";
import { CONTRACT_CONFIG } from "./contractConfig";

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
  contractMethod: ContractFunctionName;
  label: string;
  type: ContractFunctionType;
  role: string;
  description: string;
  uiSurface: string;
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

export type ContractCallArgument = ReturnType<typeof nativeToScVal>;

export type PreparedContractInvocation = {
  ready: boolean;
  functionName: ContractFunctionName;
  contractId: string;
  rpcUrl: string;
  networkPassphrase: string;
  sdkPackage: "@stellar/stellar-sdk";
  rpcPackage: "@stellar/stellar-sdk/rpc";
  operationSummary: string;
  reason?: string;
};

export type ContractActionResult = {
  functionName: ContractFunctionName;
  txHash: string;
  message: string;
  timestamp: string;
  explorerUrl: string;
  sdkPackage: "@stellar/stellar-sdk";
};

export const STELLAR_SDK_INTEGRATION = {
  sdkPackage: "@stellar/stellar-sdk",
  rpcPackage: "@stellar/stellar-sdk/rpc",
  networkPassphrase: CONTRACT_CONFIG.networkPassphrase || Networks.TESTNET,
  rpcUrl: CONTRACT_CONFIG.rpcUrl
} as const;

export const CONTRACT_FUNCTIONS: ContractFunction[] = [
  {
    name: "initialize",
    contractMethod: "initialize",
    label: "Initialize protocol",
    type: "write",
    role: "Admin",
    description: "Creates employer config, max advance policy, and initial protocol stats.",
    uiSurface: "Protocol setup"
  },
  {
    name: "register_employee",
    contractMethod: "register_employee",
    label: "Register employee",
    type: "write",
    role: "Employer",
    description: "Adds an employee salary record controlled by the configured employer.",
    uiSurface: "Employee onboarding panel"
  },
  {
    name: "update_earned_wages",
    contractMethod: "update_earned_wages",
    label: "Update earned wages",
    type: "write",
    role: "Employer",
    description: "Updates earned but unpaid salary for an employee.",
    uiSurface: "Payroll operations panel"
  },
  {
    name: "request_advance",
    contractMethod: "request_advance",
    label: "Request advance",
    type: "write",
    role: "Employee",
    description: "Lets an employee request a portion of earned wages before payday.",
    uiSurface: "Advance request workspace"
  },
  {
    name: "approve_advance",
    contractMethod: "approve_advance",
    label: "Approve advance",
    type: "write",
    role: "Employer",
    description: "Approves a pending request with an employer-controlled amount.",
    uiSurface: "Employer approval queue"
  },
  {
    name: "reject_advance",
    contractMethod: "reject_advance",
    label: "Reject advance",
    type: "write",
    role: "Employer",
    description: "Rejects a pending request with a clear reason.",
    uiSurface: "Employer approval queue"
  },
  {
    name: "cancel_request",
    contractMethod: "cancel_request",
    label: "Cancel request",
    type: "write",
    role: "Employee",
    description: "Lets the employee cancel a pending request.",
    uiSurface: "Advance request workspace"
  },
  {
    name: "disburse_advance",
    contractMethod: "disburse_advance",
    label: "Disburse advance",
    type: "write",
    role: "Employer",
    description: "Marks an approved advance as paid out to the employee.",
    uiSurface: "Disbursement panel"
  },
  {
    name: "recover_from_payroll",
    contractMethod: "recover_from_payroll",
    label: "Recover from payroll",
    type: "write",
    role: "Employer",
    description: "Recovers a disbursed advance from the next payroll run.",
    uiSurface: "Payroll recovery panel"
  },
  {
    name: "get_employee",
    contractMethod: "get_employee",
    label: "Read employee",
    type: "read",
    role: "Viewer",
    description: "Reads one employee salary and outstanding advance record.",
    uiSurface: "Employee dashboard"
  },
  {
    name: "get_advance_request",
    contractMethod: "get_advance_request",
    label: "Read advance request",
    type: "read",
    role: "Viewer",
    description: "Reads one advance request by ID.",
    uiSurface: "Request lifecycle cards"
  },
  {
    name: "get_audit_record",
    contractMethod: "get_audit_record",
    label: "Read audit record",
    type: "read",
    role: "Viewer",
    description: "Reads one audit trail record by ID.",
    uiSurface: "Activity feed"
  },
  {
    name: "get_audit_count",
    contractMethod: "get_audit_count",
    label: "Read audit count",
    type: "read",
    role: "Viewer",
    description: "Reads the total audit record count.",
    uiSurface: "Metrics cards"
  },
  {
    name: "get_stats",
    contractMethod: "get_stats",
    label: "Read stats",
    type: "read",
    role: "Viewer",
    description: "Reads protocol-level payroll advance metrics.",
    uiSurface: "Metrics cards"
  },
  {
    name: "get_config",
    contractMethod: "get_config",
    label: "Read config",
    type: "read",
    role: "Viewer",
    description: "Reads employer config and max advance policy.",
    uiSurface: "Contract runtime card"
  }
];

export const CONTRACT_FUNCTION_NAMES: ContractFunctionName[] = CONTRACT_FUNCTIONS.map((item) => item.name);

export const WRITE_CONTRACT_FUNCTIONS: ContractFunctionName[] = CONTRACT_FUNCTIONS
  .filter((item) => item.type === "write")
  .map((item) => item.name);

export const READ_CONTRACT_FUNCTIONS: ContractFunctionName[] = CONTRACT_FUNCTIONS
  .filter((item) => item.type === "read")
  .map((item) => item.name);

export const CONTRACT_FUNCTION_MATCHES = CONTRACT_FUNCTIONS.map((item) => ({
  contractFile: "contracts/payroll_advance/src/lib.rs",
  frontendFile: "frontend/src/contract.ts",
  serviceFile: "frontend/src/services/contract.ts",
  contractMethod: item.contractMethod,
  frontendFunction: item.name,
  type: item.type,
  uiSurface: item.uiSurface
}));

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
  if (!hasDeployedContractId()) {
    return CONTRACT_CONFIG.explorerBaseUrl;
  }

  return `${CONTRACT_CONFIG.explorerBaseUrl}/contract/${CONTRACT_CONFIG.contractId}`;
}

export function getTransactionExplorerUrl(txHash: string) {
  return `${CONTRACT_CONFIG.explorerBaseUrl}/tx/${txHash}`;
}

export function hasDeployedContractId() {
  return CONTRACT_CONFIG.contractId.startsWith("C") && CONTRACT_CONFIG.contractId.length > 20;
}

export function getContractFunction(functionName: ContractFunctionName) {
  const contractFunction = CONTRACT_FUNCTIONS.find((item) => item.name === functionName);

  if (!contractFunction) {
    throw new Error(`Unsupported payroll advance contract function: ${functionName}`);
  }

  return contractFunction;
}

export function createPayrollRpcServer() {
  return new StellarRpcServer(CONTRACT_CONFIG.rpcUrl);
}

export function createPayrollContractClient() {
  if (!hasDeployedContractId()) {
    throw new Error("Contract ID is not deployed yet. Update frontend/src/contractConfig.ts first.");
  }

  return new Contract(CONTRACT_CONFIG.contractId);
}

export function toContractArg(value: string | number | bigint | boolean): ContractCallArgument {
  return nativeToScVal(value);
}

export function buildPayrollContractOperation(
  functionName: ContractFunctionName,
  args: ContractCallArgument[] = []
) {
  const contract = createPayrollContractClient();
  return contract.call(functionName, ...args);
}

export function preparePayrollContractInvocation(
  functionName: ContractFunctionName,
  args: ContractCallArgument[] = []
): PreparedContractInvocation {
  const contractFunction = getContractFunction(functionName);
  createPayrollRpcServer();

  if (!hasDeployedContractId()) {
    return {
      ready: false,
      functionName,
      contractId: CONTRACT_CONFIG.contractId,
      rpcUrl: CONTRACT_CONFIG.rpcUrl,
      networkPassphrase: CONTRACT_CONFIG.networkPassphrase || Networks.TESTNET,
      sdkPackage: "@stellar/stellar-sdk",
      rpcPackage: "@stellar/stellar-sdk/rpc",
      operationSummary: `${contractFunction.contractMethod} is mapped to Stellar SDK contract invocation.`,
      reason: "Contract ID is still UPDATE_AFTER_DEPLOY. Deploy the Soroban contract and update contractConfig.ts."
    };
  }

  buildPayrollContractOperation(functionName, args);

  return {
    ready: true,
    functionName,
    contractId: CONTRACT_CONFIG.contractId,
    rpcUrl: CONTRACT_CONFIG.rpcUrl,
    networkPassphrase: CONTRACT_CONFIG.networkPassphrase || Networks.TESTNET,
    sdkPackage: "@stellar/stellar-sdk",
    rpcPackage: "@stellar/stellar-sdk/rpc",
    operationSummary: `${contractFunction.contractMethod} operation is prepared through Contract.call from @stellar/stellar-sdk.`
  };
}

export function validateContractFunctionMatching() {
  return CONTRACT_FUNCTIONS.every((item) => item.name === item.contractMethod);
}

export async function simulateContractAction(
  functionName: ContractFunctionName
): Promise<ContractActionResult> {
  const prepared = preparePayrollContractInvocation(functionName);

  await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 320));

  const txHash = `mock-${functionName}-${Date.now().toString(16)}`;

  return {
    functionName,
    txHash,
    message: prepared.ready
      ? `${functionName} prepared with @stellar/stellar-sdk contract invocation.`
      : `${functionName} mapped to @stellar/stellar-sdk. Deploy contract ID before submitting a real transaction.`,
    timestamp: new Date().toISOString(),
    explorerUrl: getTransactionExplorerUrl(txHash),
    sdkPackage: "@stellar/stellar-sdk"
  };
}