export const SECURITY_REQUIREMENTS = [
  "At least 8 characters in length",
  "Include at least one uppercase and one lowercase letter",
  "Include at least one digit or symbol",
];

export function formatAccountDate(dateStr?: string): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
