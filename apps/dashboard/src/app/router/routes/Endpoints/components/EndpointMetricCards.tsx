"use client";

import { Check, Globe, Webhook } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubPara } from "@/components/ui/sub-para";

interface EndpointMetricCardsProps {
  totalCount: number;
  activeCount: number;
  disabledCount: number;
}

export function EndpointMetricCards({
  totalCount,
  activeCount,
  disabledCount,
}: EndpointMetricCardsProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Total Endpoints
          </span>
          <Webhook className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {totalCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Registered webhook destinations
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Active Delivery
          </span>
          <Check className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {activeCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Receiving live dispatches
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Paused / Inactive
          </span>
          <Globe className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {disabledCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Delivery paused or suspended
          </SubPara>
        </CardContent>
      </Card>
    </div>
  );
}
