export function formatEndpointDate(dateStr: string): string {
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

export function maskSigningSecret(secret?: string): string {
  if (!secret) return "whsec_••••••••••••";
  if (secret.length <= 10) return "••••••••••••";
  return `${secret.slice(0, 6)}••••••••••••${secret.slice(-4)}`;
}

export const ENDPOINT_COLUMNS = [
  "Destination URL",
  "Signing Secret",
  "Event Subscriptions",
  "Status",
  "Created",
  "Actions",
];
