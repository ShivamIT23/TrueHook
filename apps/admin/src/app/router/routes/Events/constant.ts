export const EVENTS_CONSTANTS = {
  TITLE: "Event Stream & Payload Inspector",
  SUBTITLE:
    "Live audit log of all events dispatched by tenant applications across the platform.",
  SEARCH_PLACEHOLDER: "Search events by ID, event type, application, or owner email...",
  EMPTY_TITLE: "No events dispatched",
  EMPTY_DESC: "No events match your filter query.",
};

export function formatEventDate(isoString: string): string {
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
