"use client";

import { ShieldCheck, Sliders } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SECURITY_FEATURES } from "../constant";

interface DeliveryPolicyCardProps {
  timeoutSeconds: string;
  setTimeoutSeconds: (val: string) => void;
  maxRetries: string;
  setMaxRetries: (val: string) => void;
}

export function DeliveryPolicyCard({
  timeoutSeconds,
  setTimeoutSeconds,
  maxRetries,
  setMaxRetries,
}: DeliveryPolicyCardProps) {
  return (
    <div className="space-y-6">
      {/* Webhook Delivery & Retry Policy */}
      <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
        <CardHeader className="p-0 mb-5">
          <SubHeading
            as="h2"
            size="sm"
            variant="foreground"
            className="flex items-center gap-2"
          >
            <Sliders className="h-4 w-4 text-primary" />
            Delivery & Retry Policy
          </SubHeading>
          <SubPara size="xs" className="mt-0.5">
            Configure HTTP connection timeouts, backoff jitter, and dispatch
            parameters.
          </SubPara>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label
              htmlFor="req-timeout"
              className="text-xs font-medium text-foreground"
            >
              HTTP Request Timeout (seconds)
            </Label>
            <Input
              id="req-timeout"
              type="number"
              min="3"
              max="60"
              value={timeoutSeconds}
              onChange={(e) => setTimeoutSeconds(e.target.value)}
              className="h-9 text-xs bg-canvas border-border text-foreground focus-visible:ring-ring"
            />
            <SubPara size="xs" className="text-[11px]">
              Outgoing delivery HTTP calls will abort if the endpoint does not
              respond within this threshold.
            </SubPara>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="max-retries"
              className="text-xs font-medium text-foreground"
            >
              Maximum Retry Attempts
            </Label>
            <Input
              id="max-retries"
              type="number"
              min="1"
              max="10"
              value={maxRetries}
              onChange={(e) => setMaxRetries(e.target.value)}
              className="h-9 text-xs bg-canvas border-border text-foreground focus-visible:ring-ring"
            />
            <SubPara size="xs" className="text-[11px]">
              Failed deliveries will be retried up to this count using
              exponential backoff with randomized jitter.
            </SubPara>
          </div>
        </div>
      </Card>

      {/* Security Policies */}
      <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
        <CardHeader className="p-0 mb-4">
          <SubHeading
            as="h2"
            size="sm"
            variant="foreground"
            className="flex items-center gap-2"
          >
            <ShieldCheck className="h-4 w-4 text-primary" />
            Security & Integrity Protections
          </SubHeading>
          <SubPara size="xs" className="mt-0.5">
            Native security controls enforced on every outbound webhook
            dispatch.
          </SubPara>
        </CardHeader>

        <div className="space-y-3 pt-1">
          {SECURITY_FEATURES.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-none border border-border bg-secondary2/40 p-3"
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary mt-0.5">
                <span className="text-[10px] font-bold">✓</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-foreground">
                  {item.title}
                </span>
                <SubPara size="xs" className="mt-0.5 text-[11px]">
                  {item.description}
                </SubPara>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
