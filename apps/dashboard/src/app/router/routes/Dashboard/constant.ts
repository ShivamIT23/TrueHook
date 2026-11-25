import { CheckCircle2, Radio, Send, ShieldCheck } from "lucide-react";

export const DASHBOARD_CONSTANTS = {
  defaultDeliverySuccessRate: "100%",
  defaultSigningAlgorithm: "SHA-256",
  quickStart: {
    badge: "Getting Started with TrueHook",
    title: "Configure your first webhook destination",
    description:
      "TrueHook handles fanout, retry scheduling with exponential backoff, and signature verification. Register an HTTPS endpoint to begin receiving webhook deliveries.",
  },
};

export const METRIC_ICONS = {
  endpoints: Radio,
  events: Send,
  delivery: CheckCircle2,
  security: ShieldCheck,
};
