"use client";

import { Activity, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubPara } from "@/components/ui/sub-para";

interface DeliveryMetricCardsProps {
  totalDeliveries: number;
  successCount: number;
  failedCount: number;
  avgLatencyMs: number;
}

export function DeliveryMetricCards({
  totalDeliveries,
  successCount,
  failedCount,
  avgLatencyMs,
}: DeliveryMetricCardsProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Total Deliveries
          </span>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {totalDeliveries}
          </div>
          <SubPara size="xs" className="mt-1">
            HTTP attempts dispatched
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Successful
          </span>
          <CheckCircle2 className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {successCount}
          </div>
          <SubPara size="xs" className="mt-1">
            HTTP 2xx response codes
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Failed / Retrying
          </span>
          <XCircle className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {failedCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Non-2xx or connection error
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Avg Latency
          </span>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {avgLatencyMs}{" "}
            <span className="text-xs font-normal text-muted-foreground">ms</span>
          </div>
          <SubPara size="xs" className="mt-1">
            Roundtrip response time
          </SubPara>
        </CardContent>
      </Card>
    </div>
  );
}
