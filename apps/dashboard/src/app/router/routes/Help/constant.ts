import { BookOpen, Code2, ShieldCheck } from "lucide-react";
import type { ElementType } from "react";
import type { SelectOption } from "@/components/ui/select";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ResourceCardItem {
  icon: ElementType;
  title: string;
  description: string;
  actionText: string;
  href?: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What delivery guarantee does TrueHook provide?",
    answer:
      "TrueHook provides an at-least-once delivery guarantee. Because network timeouts or worker restarts can occur while an HTTP response is in flight, customer endpoints should always design webhook consumers to be idempotent by checking the unique event_id before processing actions.",
  },
  {
    question: "How do I verify the webhook payload signature?",
    answer:
      "Every outgoing HTTP delivery includes two headers: 'truehook-timestamp' (Unix epoch seconds) and 'truehook-signature'. The signature is computed as HMAC-SHA256(key=signing_secret, message='timestamp.payload'). Always compare signatures using constant-time comparison to prevent timing side-channel attacks.",
  },
  {
    question: "How does the retry backoff schedule work?",
    answer:
      "Failed deliveries (HTTP 4xx/5xx or connection timeouts) are scheduled for subsequent attempts using exponential backoff with randomized jitter. This prevents destination services from experiencing thundering-herd overload during recoveries.",
  },
  {
    question: "How does TrueHook protect against SSRF?",
    answer:
      "TrueHook validates every registered endpoint URL and re-checks destination IP addresses at socket connection time. Requests targeting loopback (127.0.0.0/8), RFC1918 private subnets (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), link-local addresses, and cloud provider metadata (169.254.169.254) are permanently blocked.",
  },
  {
    question: "Can I manually replay a past event or failed delivery?",
    answer:
      "Yes. From the Deliveries inspection panel in your dashboard, click any delivery attempt to view raw headers and payload, and click 'Replay Delivery' to trigger an immediate new delivery attempt using the exact same event payload and event ID.",
  },
];

export const RESOURCE_CARDS: ResourceCardItem[] = [
  {
    icon: Code2,
    title: "Quickstart Guide",
    description:
      "Step-by-step instructions to register endpoints, publish your first event, and consume webhooks.",
    actionText: "Read Quickstart",
  },
  {
    icon: ShieldCheck,
    title: "Signature Verification",
    description:
      "HMAC-SHA256 signature validation examples in Go, Node.js, Python, and Ruby to secure your endpoints.",
    actionText: "View Code Samples",
  },
  {
    icon: BookOpen,
    title: "API Documentation",
    description:
      "Complete REST API reference covering endpoints, event dispatch, attempt logs, and query filtering.",
    actionText: "Explore REST API",
  },
];

export const TICKET_CATEGORIES: SelectOption[] = [
  { value: "integration", label: "Webhook Integration & Verification" },
  { value: "delivery", label: "Delivery Failures & Latency" },
  { value: "billing", label: "Billing & Enterprise Quotas" },
  { value: "security", label: "Security & IP Whitelisting" },
  { value: "other", label: "General Feedback / Other" },
];
