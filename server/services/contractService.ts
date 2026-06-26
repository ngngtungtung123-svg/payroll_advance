import { randomUUID } from "node:crypto";

export type ContractFunctionType = "read" | "write";

export type ContractFunction = {
  name: string;
  type: ContractFunctionType;
  role: string;
  description: string;
};

export type InteractionStatus = "success" | "pending" | "failed";

export type InteractionRecord = {
  id: string;
  wallet: string;
  action: string;
  status: InteractionStatus;
  txHash: string;
  timestamp: string;
};

export type FeedbackRecord = {
  id: string;
  role: string;
  score: number;
  comment: string;
  timestamp: string;
};

export type PayrollStats = {
  totalEmployees: number;
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  disbursedRequests: number;
  recoveredRequests: number;
  rejectedRequests: number;
  cancelledRequests: number;
  totalRequested: number;
  totalApproved: number;
  totalDisbursed: number;
  totalRecovered: number;
  auditRecords: number;
};

export type AnalyticsSummary = {
  totalInteractions: number;
  successfulInteractions: number;
  failedInteractions: number;
  pendingInteractions: number;
  feedbackCount: number;
  averageFeedbackScore: number;
};

export const contractConfig = {
  projectName: "Payroll Advance Protocol",
  network: "Stellar Testnet",
  networkPassphrase: "Test SDF Network ; September 2015",
  rpcUrl: "https://soroban-testnet.stellar.org",
  explorerBaseUrl: "https://stellar.expert/explorer/testnet",
  contractId: "UPDATE_AFTER_DEPLOY",
  repository: "https://github.com/ngngtungtung123-svg/payroll_advance"
};

export const contractFunctions: ContractFunction[] = [
  {
    name: "initialize",
    type: "write",
    role: "Admin",
    description: "Creates employer config, max advance policy, protocol metadata, and initial stats."
  },
  {
    name: "register_employee",
    type: "write",
    role: "Employer",
    description: "Registers an employee salary record controlled by the configured employer."
  },
  {
    name: "update_earned_wages",
    type: "write",
    role: "Employer",
    description: "Updates earned but unpaid wages for an employee."
  },
  {
    name: "request_advance",
    type: "write",
    role: "Employee",
    description: "Lets an employee request a salary advance within the earned wage limit."
  },
  {
    name: "approve_advance",
    type: "write",
    role: "Employer",
    description: "Approves a pending request with an approved amount."
  },
  {
    name: "reject_advance",
    type: "write",
    role: "Employer",
    description: "Rejects a pending request with a reason."
  },
  {
    name: "cancel_request",
    type: "write",
    role: "Employee",
    description: "Lets an employee cancel a pending request."
  },
  {
    name: "disburse_advance",
    type: "write",
    role: "Employer",
    description: "Marks an approved advance as paid out to the employee."
  },
  {
    name: "recover_from_payroll",
    type: "write",
    role: "Employer",
    description: "Recovers a disbursed advance from the next payroll run."
  },
  {
    name: "get_employee",
    type: "read",
    role: "Viewer",
    description: "Reads an employee salary and outstanding advance record."
  },
  {
    name: "get_advance_request",
    type: "read",
    role: "Viewer",
    description: "Reads one advance request by ID."
  },
  {
    name: "get_audit_record",
    type: "read",
    role: "Viewer",
    description: "Reads one audit record by ID."
  },
  {
    name: "get_audit_count",
    type: "read",
    role: "Viewer",
    description: "Reads total audit record count."
  },
  {
    name: "get_stats",
    type: "read",
    role: "Viewer",
    description: "Reads protocol-level payroll advance metrics."
  },
  {
    name: "get_config",
    type: "read",
    role: "Viewer",
    description: "Reads employer config and max advance policy."
  }
];

const payrollStats: PayrollStats = {
  totalEmployees: 32,
  totalRequests: 58,
  pendingRequests: 9,
  approvedRequests: 7,
  disbursedRequests: 15,
  recoveredRequests: 22,
  rejectedRequests: 3,
  cancelledRequests: 2,
  totalRequested: 38200,
  totalApproved: 31950,
  totalDisbursed: 28750,
  totalRecovered: 20100,
  auditRecords: 144
};

const interactions: InteractionRecord[] = [
  {
    id: "interaction-001",
    wallet: "GEMP...ANNA",
    action: "request_advance",
    status: "success",
    txHash: "mock-request-001",
    timestamp: new Date().toISOString()
  },
  {
    id: "interaction-002",
    wallet: "GEMP...MINH",
    action: "approve_advance",
    status: "success",
    txHash: "mock-approve-002",
    timestamp: new Date().toISOString()
  },
  {
    id: "interaction-003",
    wallet: "GEMP...LINA",
    action: "recover_from_payroll",
    status: "success",
    txHash: "mock-recover-003",
    timestamp: new Date().toISOString()
  }
];

const feedback: FeedbackRecord[] = [
  {
    id: "feedback-001",
    role: "Employee",
    score: 5,
    comment: "The earned wage limit makes the advance request flow easy to understand.",
    timestamp: new Date().toISOString()
  },
  {
    id: "feedback-002",
    role: "Employer",
    score: 4,
    comment: "Approval, disbursement, and payroll recovery tracking are clear.",
    timestamp: new Date().toISOString()
  }
];

export function getHealth() {
  return {
    ok: true,
    service: "payroll-advance-level4-server",
    timestamp: new Date().toISOString()
  };
}

export function getConfig() {
  return contractConfig;
}

export function getContractFunctions() {
  return contractFunctions;
}

export function getPayrollStats() {
  return payrollStats;
}

export function getInteractions() {
  return interactions;
}

export function addInteraction(input: {
  wallet: string;
  action: string;
  status?: InteractionStatus;
  txHash?: string;
}) {
  const record: InteractionRecord = {
    id: randomUUID(),
    wallet: input.wallet || "unknown-wallet",
    action: input.action || "unknown-action",
    status: input.status ?? "success",
    txHash: input.txHash || `mock-${Date.now().toString(16)}`,
    timestamp: new Date().toISOString()
  };

  interactions.unshift(record);
  return record;
}

export function getFeedback() {
  return feedback;
}

export function addFeedback(input: {
  role: string;
  score: number;
  comment: string;
}) {
  const safeScore = Math.max(1, Math.min(5, Number(input.score) || 1));

  const record: FeedbackRecord = {
    id: randomUUID(),
    role: input.role || "User",
    score: safeScore,
    comment: input.comment || "No comment provided.",
    timestamp: new Date().toISOString()
  };

  feedback.unshift(record);
  return record;
}

export function getAnalyticsSummary(): AnalyticsSummary {
  const totalInteractions = interactions.length;
  const successfulInteractions = interactions.filter((item) => item.status === "success").length;
  const failedInteractions = interactions.filter((item) => item.status === "failed").length;
  const pendingInteractions = interactions.filter((item) => item.status === "pending").length;
  const feedbackCount = feedback.length;
  const scoreSum = feedback.reduce((sum, item) => sum + item.score, 0);

  return {
    totalInteractions,
    successfulInteractions,
    failedInteractions,
    pendingInteractions,
    feedbackCount,
    averageFeedbackScore: feedbackCount === 0 ? 0 : Number((scoreSum / feedbackCount).toFixed(2))
  };
}

export function getProductReadiness() {
  return {
    product: "Payroll Advance Protocol",
    status: "development-ready",
    architecture: {
      smartContract: true,
      frontendDashboard: true,
      backendApi: true,
      analytics: true,
      feedbackCollection: true,
      deploymentConfig: false,
      ciCd: false
    },
    contractFunctions: contractFunctions.map((item) => item.name),
    nextSteps: [
      "Add deployment configuration",
      "Add CI/CD workflow",
      "Deploy contract to Stellar Testnet",
      "Update frontend contractConfig.ts with deployed contract ID",
      "Collect wallet interactions and user feedback"
    ]
  };
}