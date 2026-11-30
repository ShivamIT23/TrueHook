"use client";

import { CheckCircle2, Radio, Send, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubPara } from "@/components/ui/sub-para";
import { DASHBOARD_CONSTANTS } from "../constant";

interface DashboardMetricsProps {
  activeEndpoints: number;
  totalEvents: number;
  deliverySuccessRate?: string;
}

export function DashboardMetrics({
  activeEndpoints,
  totalEvents,
  deliverySuccessRate,
}: DashboardMetricsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Active Endpoints
          </span>
          <Radio className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {activeEndpoints}
          </div>
          <SubPara size="xs" className="mt-1">
            Ready for registration
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Events Streamed
          </span>
          <Send className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {totalEvents}
          </div>
          <SubPara size="xs" className="mt-1">
            Published this month
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Delivery Success
          </span>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {deliverySuccessRate || DASHBOARD_CONSTANTS.defaultDeliverySuccessRate}
          </div>
          <SubPara size="xs" className="mt-1">
            At-least-once reliability
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            HMAC Signing
          </span>
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {DASHBOARD_CONSTANTS.defaultSigningAlgorithm}
          </div>
          <SubPara size="xs" className="mt-1">
            Payload tamper verification
          </SubPara>
        </CardContent>
      </Card>
    </div>
  );
}
