export const APPLICATIONS_CONSTANTS = {
  TITLE: "Tenant Applications Directory",
  SUBTITLE:
    "Direct oversight of all customer webhook applications, endpoints count, and event streams.",
  SEARCH_PLACEHOLDER: "Search by application name, description, or owner email...",
  EMPTY_TITLE: "No applications found",
  EMPTY_DESC: "No tenant applications match your query.",
};

export function formatApplicationDate(isoString: string): string {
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
