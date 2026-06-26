import { beforeEach, describe, expect, it } from "vitest";
import {
  CONTRACT_FUNCTIONS,
  calculateAdvanceLimit,
  getContractExplorerUrl,
  simulateContractAction
} from "./contract";
import {
  clearAnalyticsEvents,
  getAnalyticsEvents,
  getAnalyticsSummary,
  trackEvent
} from "./analytics";

describe("payroll frontend services", () => {
  beforeEach(() => {
    clearAnalyticsEvents();
  });

  it("maps payroll contract function coverage", () => {
    const names = CONTRACT_FUNCTIONS.map((item) => item.name);

    expect(names).toContain("initialize");
    expect(names).toContain("register_employee");
    expect(names).toContain("request_advance");
    expect(names).toContain("approve_advance");
    expect(names).toContain("disburse_advance");
    expect(names).toContain("recover_from_payroll");
    expect(names).toContain("get_stats");
  });

  it("calculates advance limit from earned wages", () => {
    expect(calculateAdvanceLimit(1000, 200, 5000)).toBe(400);
    expect(calculateAdvanceLimit(500, 700, 5000)).toBe(0);
  });

  it("returns explorer URL", () => {
    expect(getContractExplorerUrl()).toContain("stellar.expert");
  });

  it("simulates contract action result", async () => {
    const result = await simulateContractAction("request_advance");

    expect(result.functionName).toBe("request_advance");
    expect(result.txHash).toContain("mock-request_advance");
  });

  it("tracks analytics events", () => {
    trackEvent("wallet_connected", { network: "testnet" });
    trackEvent("contract_action_success", { action: "request_advance" });

    const events = getAnalyticsEvents();
    const summary = getAnalyticsSummary();

    expect(events.length).toBe(2);
    expect(summary.walletInteractions).toBe(1);
    expect(summary.contractActions).toBe(1);
  });
});