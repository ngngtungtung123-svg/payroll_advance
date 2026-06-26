import { describe, expect, it } from "vitest";
import {
  addFeedback,
  addInteraction,
  getAnalyticsSummary,
  getConfig,
  getContractFunctions,
  getPayrollStats,
  getProductReadiness,
  type ContractFunction
} from "../services/contractService.js";

describe("payroll backend service", () => {
  it("returns runtime config for Stellar testnet", () => {
    const config = getConfig();

    expect(config.projectName).toBe("Payroll Advance Protocol");
    expect(config.network).toBe("Stellar Testnet");
    expect(config.contractId).toBe("UPDATE_AFTER_DEPLOY");
  });

  it("maps contract functions for frontend and backend integration", () => {
    const functions = getContractFunctions();
    const names = functions.map((item: ContractFunction) => item.name);

    expect(names).toContain("initialize");
    expect(names).toContain("register_employee");
    expect(names).toContain("update_earned_wages");
    expect(names).toContain("request_advance");
    expect(names).toContain("approve_advance");
    expect(names).toContain("reject_advance");
    expect(names).toContain("cancel_request");
    expect(names).toContain("disburse_advance");
    expect(names).toContain("recover_from_payroll");
    expect(names).toContain("get_stats");
  });

  it("returns payroll stats", () => {
    const stats = getPayrollStats();

    expect(stats.totalEmployees).toBeGreaterThan(0);
    expect(stats.totalRequests).toBeGreaterThan(0);
    expect(stats.totalDisbursed).toBeGreaterThan(0);
  });

  it("summarizes interactions and feedback", () => {
    addInteraction({
      wallet: "GTEST...USER",
      action: "request_advance",
      status: "success",
      txHash: "mock-test"
    });

    addFeedback({
      role: "Employee",
      score: 5,
      comment: "Clear payroll advance flow."
    });

    const summary = getAnalyticsSummary();

    expect(summary.totalInteractions).toBeGreaterThanOrEqual(1);
    expect(summary.feedbackCount).toBeGreaterThanOrEqual(1);
    expect(summary.averageFeedbackScore).toBeGreaterThan(0);
  });

  it("returns product readiness coverage", () => {
    const readiness = getProductReadiness();

    expect(readiness.product).toBe("Payroll Advance Protocol");
    expect(readiness.architecture.smartContract).toBe(true);
    expect(readiness.architecture.frontendDashboard).toBe(true);
    expect(readiness.architecture.backendApi).toBe(true);
    expect(readiness.contractFunctions).toContain("request_advance");
    expect(readiness.contractFunctions).toContain("recover_from_payroll");
  });
});