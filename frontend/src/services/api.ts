import {
  MOCK_ADVANCES,
  MOCK_EMPLOYEES,
  MOCK_STATS,
  type ProtocolStats
} from "./contract";

export type InteractionStatus = "success" | "pending" | "failed";

export type InteractionRecord = {
  id: string;
  wallet: string;
  action: string;
  status: InteractionStatus;
  timestamp: string;
  txHash: string;
};

export type FeedbackRecord = {
  id: string;
  role: string;
  score: number;
  comment: string;
  timestamp: string;
};

const interactions: InteractionRecord[] = [
  {
    id: "interaction-001",
    wallet: "GEMP...ANNA",
    action: "request_advance",
    status: "success",
    timestamp: "2 minutes ago",
    txHash: "mock-request-001"
  },
  {
    id: "interaction-002",
    wallet: "GEMP...MINH",
    action: "approve_advance",
    status: "success",
    timestamp: "8 minutes ago",
    txHash: "mock-approve-002"
  }
];

const feedback: FeedbackRecord[] = [
  {
    id: "feedback-001",
    role: "Employee",
    score: 5,
    comment: "The earned wage limit makes the request flow easy to understand.",
    timestamp: new Date().toISOString()
  }
];

export async function fetchProtocolStats(): Promise<ProtocolStats> {
  await wait();
  return MOCK_STATS;
}

export async function fetchEmployees() {
  await wait();
  return MOCK_EMPLOYEES;
}

export async function fetchAdvanceRequests() {
  await wait();
  return MOCK_ADVANCES;
}

export async function fetchRecentInteractions(): Promise<InteractionRecord[]> {
  await wait();
  return interactions;
}

export async function submitFeedback(input: {
  role: string;
  score: number;
  comment: string;
}): Promise<FeedbackRecord> {
  await wait();

  const record: FeedbackRecord = {
    id: `feedback-${Date.now().toString(16)}`,
    role: input.role,
    score: input.score,
    comment: input.comment,
    timestamp: new Date().toISOString()
  };

  feedback.unshift(record);
  return record;
}

function wait() {
  return new Promise((resolve) => globalThis.setTimeout(resolve, 180));
}