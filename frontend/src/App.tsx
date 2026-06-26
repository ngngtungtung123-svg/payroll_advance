import { useMemo, useState } from "react";
import { CONTRACT_CONFIG } from "./contractConfig";
import {
  CONTRACT_FUNCTIONS,
  MOCK_ADVANCES,
  MOCK_EMPLOYEES,
  calculateAdvanceLimit,
  getContractExplorerUrl,
  simulateContractAction,
  type ContractFunctionName
} from "./services/contract";
import {
  fetchProtocolStats,
  fetchRecentInteractions,
  submitFeedback,
  type FeedbackRecord,
  type InteractionRecord
} from "./services/api";
import { getAnalyticsEvents, getAnalyticsSummary, trackEvent } from "./services/analytics";

declare global {
  interface Window {
    freighterApi?: {
      isConnected?: () => Promise<boolean>;
      getPublicKey?: () => Promise<string>;
    };
  }
}

type WalletState = {
  connected: boolean;
  publicKey: string;
};

type UiStatus = {
  type: "idle" | "loading" | "success" | "error";
  message: string;
  txHash?: string;
};

const initialWallet: WalletState = {
  connected: false,
  publicKey: ""
};

function shortenAddress(value: string) {
  if (!value) {
    return "Not connected";
  }

  if (value.length < 12) {
    return value;
  }

  return `${value.slice(0, 6)}...${value.slice(-6)}`;
}

function formatMoney(value: number) {
  return `$${value.toLocaleString()}`;
}

function App() {
  const [wallet, setWallet] = useState<WalletState>(initialWallet);
  const [status, setStatus] = useState<UiStatus>({
    type: "idle",
    message: "Ready to connect wallet and prepare payroll advance actions."
  });
  const [selectedAction, setSelectedAction] =
    useState<ContractFunctionName>("request_advance");
  const [interactions, setInteractions] = useState<InteractionRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackRole, setFeedbackRole] = useState("Employee");
  const [feedbackScore, setFeedbackScore] = useState(5);
  const [stats, setStats] = useState({
    totalEmployees: 32,
    totalRequests: 58,
    pendingRequests: 9,
    approvedRequests: 7,
    disbursedRequests: 15,
    recoveredRequests: 22,
    totalDisbursed: 28750,
    totalRecovered: 20100,
    auditRecords: 144
  });

  const writeFunctions = useMemo(
    () => CONTRACT_FUNCTIONS.filter((item) => item.type === "write"),
    []
  );

  const readFunctions = useMemo(
    () => CONTRACT_FUNCTIONS.filter((item) => item.type === "read"),
    []
  );

  const analyticsSummary = getAnalyticsSummary();
  const analyticsEvents = getAnalyticsEvents();

  async function connectWallet() {
    setStatus({
      type: "loading",
      message: "Checking Freighter wallet connection..."
    });

    try {
      if (!window.freighterApi) {
        setStatus({
          type: "error",
          message:
            "Wallet not found. Install Freighter or open this app in a browser with Freighter enabled."
        });
        trackEvent("wallet_not_found", { network: CONTRACT_CONFIG.network });
        return;
      }

      const isConnected = await window.freighterApi.isConnected?.();

      if (!isConnected) {
        setStatus({
          type: "error",
          message:
            "Wallet is not connected yet. Open Freighter and approve this app."
        });
        trackEvent("wallet_not_connected", { network: CONTRACT_CONFIG.network });
        return;
      }

      const publicKey = (await window.freighterApi.getPublicKey?.()) ?? "";

      setWallet({
        connected: Boolean(publicKey),
        publicKey
      });

      setStatus({
        type: "success",
        message: "Wallet connected successfully."
      });

      trackEvent("wallet_connected", {
        network: CONTRACT_CONFIG.network,
        hasPublicKey: Boolean(publicKey)
      });
    } catch {
      setStatus({
        type: "error",
        message: "User rejected wallet connection or wallet request failed."
      });
      trackEvent("wallet_connection_failed", {
        network: CONTRACT_CONFIG.network
      });
    }
  }

  function disconnectWallet() {
    setWallet(initialWallet);
    setStatus({
      type: "idle",
      message: "Wallet disconnected."
    });
    trackEvent("wallet_disconnected", {});
  }

  async function refreshProductData() {
    setStatus({
      type: "loading",
      message: "Refreshing payroll stats and wallet interaction records..."
    });

    const [nextStats, nextInteractions] = await Promise.all([
      fetchProtocolStats(),
      fetchRecentInteractions()
    ]);

    setStats(nextStats);
    setInteractions(nextInteractions);

    setStatus({
      type: "success",
      message: "Product data refreshed."
    });

    trackEvent("dashboard_data_refreshed", {
      interactions: nextInteractions.length,
      totalRequests: nextStats.totalRequests
    });
  }

  async function runAction() {
    if (!wallet.connected) {
      setStatus({
        type: "error",
        message: "Connect wallet before running a contract action."
      });
      trackEvent("contract_action_blocked", {
        reason: "wallet_not_connected",
        action: selectedAction
      });
      return;
    }

    setStatus({
      type: "loading",
      message: `Preparing ${selectedAction} transaction...`
    });

    const result = await simulateContractAction(selectedAction);

    setStatus({
      type: "success",
      message: result.message,
      txHash: result.txHash
    });

    setInteractions((current) => [
      {
        id: result.txHash,
        wallet: shortenAddress(wallet.publicKey),
        action: result.functionName,
        status: "success",
        timestamp: "just now",
        txHash: result.txHash
      },
      ...current
    ]);

    trackEvent("contract_action_success", {
      action: selectedAction,
      network: CONTRACT_CONFIG.network
    });
  }

  async function sendFeedback() {
    if (!feedbackComment.trim()) {
      setStatus({
        type: "error",
        message: "Please enter product feedback before submitting."
      });
      return;
    }

    const record = await submitFeedback({
      role: feedbackRole,
      score: feedbackScore,
      comment: feedbackComment.trim()
    });

    setFeedback((current) => [record, ...current]);
    setFeedbackComment("");

    setStatus({
      type: "success",
      message: "Feedback saved for product validation summary."
    });

    trackEvent("feedback_submitted", {
      role: feedbackRole,
      score: feedbackScore
    });
  }

  return (
    <main className="app-shell">
      <nav className="topbar">
        <div>
          <p className="eyebrow">Stellar Soroban Level 4 MVP</p>
          <h1>Payroll Advance Protocol</h1>
        </div>

        <div className="wallet-card">
          <span>{shortenAddress(wallet.publicKey)}</span>
          {wallet.connected ? (
            <button className="secondary-button" onClick={disconnectWallet}>
              Disconnect
            </button>
          ) : (
            <button className="primary-button" onClick={connectWallet}>
              Connect wallet
            </button>
          )}
        </div>
      </nav>

      <section className="hero-grid">
        <div className="hero-card">
          <p className="eyebrow">Earned wage access on Stellar</p>
          <h2>Request, approve, disburse, and recover payroll advances.</h2>
          <p>
            payroll_advance helps employees access already-earned wages before payday.
            Employers review every request, approve the amount, disburse the advance,
            and recover it from the next payroll run.
          </p>

          <div className="hero-actions">
            <button className="primary-button" onClick={refreshProductData}>
              Refresh product data
            </button>
            <a className="link-button" href={getContractExplorerUrl()} target="_blank" rel="noreferrer">
              Open explorer
            </a>
          </div>
        </div>

        <div className="contract-card">
          <p className="eyebrow">Contract runtime</p>
          <dl>
            <div>
              <dt>Network</dt>
              <dd>{CONTRACT_CONFIG.network}</dd>
            </div>
            <div>
              <dt>Contract ID</dt>
              <dd>{CONTRACT_CONFIG.contractId}</dd>
            </div>
            <div>
              <dt>RPC</dt>
              <dd>{CONTRACT_CONFIG.rpcUrl}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="metrics-grid">
        <article>
          <span>Employees</span>
          <strong>{stats.totalEmployees}</strong>
        </article>
        <article>
          <span>Total requests</span>
          <strong>{stats.totalRequests}</strong>
        </article>
        <article>
          <span>Disbursed</span>
          <strong>{formatMoney(stats.totalDisbursed)}</strong>
        </article>
        <article>
          <span>Recovered</span>
          <strong>{formatMoney(stats.totalRecovered)}</strong>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Contract actions</p>
              <h3>Function coverage</h3>
            </div>
            <span className="pill">{CONTRACT_FUNCTIONS.length} functions</span>
          </div>

          <label className="field-label" htmlFor="action">
            Select write action
          </label>
          <select
            id="action"
            value={selectedAction}
            onChange={(event) =>
              setSelectedAction(event.target.value as ContractFunctionName)
            }
          >
            {writeFunctions.map((item) => (
              <option key={item.name} value={item.name}>
                {item.label}
              </option>
            ))}
          </select>

          <button className="primary-button full-width" onClick={runAction}>
            Run selected action
          </button>

          <div className={`status-box ${status.type}`}>
            <strong>{status.type.toUpperCase()}</strong>
            <p>{status.message}</p>
            {status.txHash ? <code>{status.txHash}</code> : null}
          </div>

          <div className="function-list">
            {[...writeFunctions, ...readFunctions].map((item) => (
              <div key={item.name} className="function-row">
                <div>
                  <strong>{item.name}</strong>
                  <p>{item.description}</p>
                </div>
                <span>{item.role}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Payroll records</p>
              <h3>Employee dashboard</h3>
            </div>
            <span className="pill">employer-controlled</span>
          </div>

          <div className="employee-list">
            {MOCK_EMPLOYEES.map((employee) => {
              const limit = calculateAdvanceLimit(
                employee.earnedAmount,
                employee.outstandingAdvance,
                5000
              );

              return (
                <div className="employee-card" key={employee.employee}>
                  <div>
                    <strong>{employee.employee}</strong>
                    <p>{employee.salaryAsset} payroll account</p>
                  </div>
                  <span className="status-pill active">Active</span>
                  <dl>
                    <div>
                      <dt>Period salary</dt>
                      <dd>{formatMoney(employee.salaryPeriodAmount)}</dd>
                    </div>
                    <div>
                      <dt>Earned</dt>
                      <dd>{formatMoney(employee.earnedAmount)}</dd>
                    </div>
                    <div>
                      <dt>Outstanding</dt>
                      <dd>{formatMoney(employee.outstandingAdvance)}</dd>
                    </div>
                    <div>
                      <dt>Available advance</dt>
                      <dd>{formatMoney(limit)}</dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Request lifecycle</p>
              <h3>Advance requests</h3>
            </div>
          </div>

          <div className="request-list">
            {MOCK_ADVANCES.map((request) => (
              <div className="request-card" key={request.requestId}>
                <div>
                  <strong>Request #{request.requestId}</strong>
                  <p>{request.employee} · {request.memo}</p>
                </div>
                <span className={`status-pill ${request.status.toLowerCase()}`}>
                  {request.status}
                </span>
                <dl>
                  <div>
                    <dt>Requested</dt>
                    <dd>{formatMoney(request.requestedAmount)}</dd>
                  </div>
                  <div>
                    <dt>Approved</dt>
                    <dd>{formatMoney(request.approvedAmount)}</dd>
                  </div>
                  <div>
                    <dt>Recovered</dt>
                    <dd>{formatMoney(request.recoveredAmount)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Product validation</p>
              <h3>User feedback</h3>
            </div>
            <span className="pill">{feedback.length} feedback</span>
          </div>

          <div className="feedback-form">
            <label className="field-label" htmlFor="role">User role</label>
            <select
              id="role"
              value={feedbackRole}
              onChange={(event) => setFeedbackRole(event.target.value)}
            >
              <option>Employee</option>
              <option>Employer</option>
              <option>Payroll operator</option>
              <option>Remote work platform</option>
            </select>

            <label className="field-label" htmlFor="score">Score: {feedbackScore}/5</label>
            <input
              id="score"
              type="range"
              min="1"
              max="5"
              value={feedbackScore}
              onChange={(event) => setFeedbackScore(Number(event.target.value))}
            />

            <label className="field-label" htmlFor="comment">Feedback</label>
            <textarea
              id="comment"
              value={feedbackComment}
              onChange={(event) => setFeedbackComment(event.target.value)}
              placeholder="Example: the employer approval step makes the advance flow feel safe..."
            />

            <button className="primary-button full-width" onClick={sendFeedback}>
              Save feedback
            </button>
          </div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Wallet interaction proof</p>
              <h3>Recent actions</h3>
            </div>
            <span className="pill">{interactions.length} records</span>
          </div>

          <div className="activity-list">
            {interactions.length === 0 ? (
              <p className="muted">Refresh data or run a contract action to populate interactions.</p>
            ) : (
              interactions.map((item) => (
                <div className="activity-row" key={item.id}>
                  <div>
                    <strong>{item.action}</strong>
                    <p>{item.wallet} · {item.timestamp}</p>
                  </div>
                  <span>{item.status}</span>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Monitoring</p>
              <h3>Analytics summary</h3>
            </div>
            <span className="pill">local telemetry</span>
          </div>

          <div className="metrics-grid compact">
            <article>
              <span>Events</span>
              <strong>{analyticsSummary.trackedEvents}</strong>
            </article>
            <article>
              <span>Wallet</span>
              <strong>{analyticsSummary.walletInteractions}</strong>
            </article>
            <article>
              <span>Contract</span>
              <strong>{analyticsSummary.contractActions}</strong>
            </article>
          </div>

          <div className="activity-list">
            {analyticsEvents.length === 0 ? (
              <p className="muted">No analytics events yet.</p>
            ) : (
              analyticsEvents.slice(0, 5).map((event) => (
                <div className="activity-row" key={`${event.name}-${event.timestamp}`}>
                  <div>
                    <strong>{event.name}</strong>
                    <p>{event.timestamp}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </main>
  );
}

export default App;