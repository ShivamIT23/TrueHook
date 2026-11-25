export const DASHBOARD_CONSTANTS = {
  TITLE: "Mission Control & Live Telemetry",
  GLOBAL_SUBTITLE:
    "System-wide real-time event pipeline, delivery health, and endpoint statuses across all customer workspaces.",
  APP_SUBTITLE:
    "Detailed telemetry stream and operational stats for active tenant application.",
};

export function formatDashboardDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "Invalid date";
  }
}
