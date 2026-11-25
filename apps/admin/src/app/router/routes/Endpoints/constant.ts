export const ENDPOINTS_CONSTANTS = {
  TITLE: "Webhook Endpoints Oversight",
  SUBTITLE:
    "Cross-application inspection of all registered destination URLs, status, and event subscriptions.",
  SEARCH_PLACEHOLDER: "Search by URL, application, or owner email...",
  EMPTY_TITLE: "No webhook endpoints found",
  EMPTY_DESC: "No registered endpoints match your search criteria.",
};

export function formatEndpointDate(isoString: string): string {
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
