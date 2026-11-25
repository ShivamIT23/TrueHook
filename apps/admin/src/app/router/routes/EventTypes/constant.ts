export const EVENT_TYPES_CONSTANTS = {
  TITLE: "Event Types Catalog",
  SUBTITLE:
    "Registered event types across all tenant applications defining dispatched webhook payloads.",
  SEARCH_PLACEHOLDER: "Search by event type name, description, or application...",
  EMPTY_TITLE: "No event types found",
  EMPTY_DESC: "No event types match your current search.",
};

export function formatEventTypeDate(isoString: string): string {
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
