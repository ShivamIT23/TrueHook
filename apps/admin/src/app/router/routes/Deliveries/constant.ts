export const DELIVERIES_CONSTANTS = {
  TITLE: "Delivery Attempts & Dispatch Telemetry",
  SUBTITLE:
    "Inspection of HTTP attempt pipelines, response status codes, latencies, and retry statuses.",
  SEARCH_PLACEHOLDER: "Search by URL, application, or event type...",
  EMPTY_TITLE: "No deliveries found",
  EMPTY_DESC: "No delivery attempts match your status or search filter.",
};

export function formatDeliveryDate(isoString: string): string {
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
