export const OVERVIEW_CONSTANTS = {
  TITLE: "Fleet Overview & System Control",
  SUBTITLE:
    "Internal telemetry, cross-tenant management, and real-time database health.",
  BADGE: "LIVE",
  REFRESH: "Refresh Fleet",
  REFRESHING: "Refreshing...",
  SEARCH_PLACEHOLDER: "Search tenants by name, email, or account UUID...",
  EMPTY_TITLE: "No registered tenants found",
  EMPTY_DESC:
    "No customer accounts match your current search query or no tenants exist yet.",
};

export function formatTenantDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Invalid date";
  }
}
