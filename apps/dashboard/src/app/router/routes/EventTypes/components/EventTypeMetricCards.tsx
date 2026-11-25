"use client";

import { Radio } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubPara } from "@/components/ui/sub-para";

interface EventTypeMetricCardsProps {
  totalCount: number;
}

export function EventTypeMetricCards({
  totalCount,
}: EventTypeMetricCardsProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="border border-border bg-canvas p-5 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <span className="text-xs font-medium text-muted-foreground">
            Configured Types
          </span>
          <Radio className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <div className="text-2xl font-bold text-foreground">
            {totalCount}
          </div>
          <SubPara size="xs" className="mt-1">
            Registered event topics
          </SubPara>
        </CardContent>
      </Card>
    </div>
  );
}
