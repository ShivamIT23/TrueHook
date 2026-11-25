"use client";

import { Bell } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AlertRulesCardProps {
  emailAlerts: boolean;
  setEmailAlerts: (val: boolean) => void;
  weeklyDigest: boolean;
  setWeeklyDigest: (val: boolean) => void;
  consecutiveThreshold: string;
  setConsecutiveThreshold: (val: string) => void;
}

export function AlertRulesCard({
  emailAlerts,
  setEmailAlerts,
  weeklyDigest,
  setWeeklyDigest,
  consecutiveThreshold,
  setConsecutiveThreshold,
}: AlertRulesCardProps) {
  return (
    <Card className="rounded-none border border-border bg-canvas p-6 shadow-xs">
      <CardHeader className="p-0 mb-5">
        <SubHeading
          as="h2"
          size="sm"
          variant="foreground"
          className="flex items-center gap-2"
        >
          <Bell className="h-4 w-4 text-primary" />
          Failure Alerts & Notifications
        </SubHeading>
        <SubPara size="xs" className="mt-0.5">
          Receive email notifications when endpoints repeatedly fail to accept
          dispatches.
        </SubPara>
      </CardHeader>

      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-none border border-border bg-secondary2/40 p-3.5">
          <div>
            <span className="text-xs font-semibold text-foreground block">
              Repeated Delivery Failure Alerts
            </span>
            <SubPara size="xs" className="text-[11px] mt-0.5">
              Send an alert email when an endpoint fails consecutively.
            </SubPara>
          </div>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => setEmailAlerts(e.target.checked)}
            className="h-4 w-4 accent-primary rounded-none cursor-pointer"
          />
        </div>

        <div className="space-y-1.5 pl-1">
          <Label
            htmlFor="failure-threshold"
            className="text-xs font-medium text-foreground"
          >
            Consecutive Failure Threshold
          </Label>
          <Input
            id="failure-threshold"
            type="number"
            min="3"
            max="100"
            value={consecutiveThreshold}
            onChange={(e) => setConsecutiveThreshold(e.target.value)}
            disabled={!emailAlerts}
            className="h-9 w-40 text-xs bg-canvas border-border text-foreground focus-visible:ring-ring disabled:opacity-50"
          />
          <SubPara size="xs" className="text-[11px]">
            Alert trigger fires after this number of consecutive delivery
            attempts fail.
          </SubPara>
        </div>

        <div className="flex items-center justify-between rounded-none border border-border bg-secondary2/40 p-3.5">
          <div>
            <span className="text-xs font-semibold text-foreground block">
              Weekly Health & Telemetry Digest
            </span>
            <SubPara size="xs" className="text-[11px] mt-0.5">
              A summary of all dispatches, success rates, and p95 delivery
              latencies.
            </SubPara>
          </div>
          <input
            type="checkbox"
            checked={weeklyDigest}
            onChange={(e) => setWeeklyDigest(e.target.checked)}
            className="h-4 w-4 accent-primary rounded-none cursor-pointer"
          />
        </div>
      </div>
    </Card>
  );
}
