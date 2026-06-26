export type AnalyticsEvent = {
  name: string;
  timestamp: string;
  payload: Record<string, string | number | boolean>;
};

const analyticsEvents: AnalyticsEvent[] = [];

export function trackEvent(
  name: string,
  payload: Record<string, string | number | boolean>
) {
  analyticsEvents.unshift({
    name,
    timestamp: new Date().toISOString(),
    payload
  });
}

export function getAnalyticsEvents() {
  return analyticsEvents;
}

export function getAnalyticsSummary() {
  const walletInteractions = analyticsEvents.filter((event) =>
    event.name.includes("wallet")
  ).length;

  const contractActions = analyticsEvents.filter((event) =>
    event.name.includes("contract")
  ).length;

  return {
    trackedEvents: analyticsEvents.length,
    walletInteractions,
    contractActions
  };
}

export function clearAnalyticsEvents() {
  analyticsEvents.splice(0, analyticsEvents.length);
}