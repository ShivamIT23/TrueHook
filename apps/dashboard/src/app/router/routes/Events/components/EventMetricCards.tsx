"use client";

import { Activity, Radio, Send } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubPara } from "@/components/ui/sub-para";

interface EventMetricCardsProps {
  totalEventsDispatched: number;
  uniqueTypesCount: number;
  avgFanout: string;
}

export function EventMetricCards({
  totalEventsDispatched,
  uniqueTypesCount,
  avgFanout,
}: EventMetricCardsProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Dispatched Events
          </span>
          <Send className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {totalEventsDispatched}
          </div>
          <SubPara size="xs" className="mt-1">
            Total lifetime triggers emitted
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Event Types
          </span>
          <Radio className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {uniqueTypesCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Distinct schemas observed
          </SubPara>
        </CardContent>
      </Card>

      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Fanout Ratio
          </span>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {avgFanout}
            <span className="text-sm font-normal text-muted-foreground ml-1">
              x
            </span>
          </div>
          <SubPara size="xs" className="mt-1">
            Avg deliveries per event
          </SubPara>
        </CardContent>
      </Card>
    </div>
  );
}
