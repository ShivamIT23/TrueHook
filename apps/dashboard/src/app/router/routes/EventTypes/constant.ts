export function formatEventTypeDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "Recently";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return "Recently";
  }
}

export const EVENT_TYPE_COLUMNS = [
  "Identifier",
  "Description",
  "Created",
  "Actions",
];
