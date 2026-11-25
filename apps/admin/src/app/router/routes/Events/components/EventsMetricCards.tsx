import { Radio, Send, Tag } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AdminEvent } from "@/lib/types";

interface EventsMetricCardsProps {
  events: AdminEvent[];
}

export function EventsMetricCards({ events }: EventsMetricCardsProps) {
  const totalEvents = events.length;
  const uniqueTypes = new Set(events.map((e) => e.event_type_name)).size;
  const totalDeliveries = events.reduce(
    (sum, e) => sum + Number(e.deliveries_count || 0),
    0,
  );
  const avgFanout =
    totalEvents > 0 ? (totalDeliveries / totalEvents).toFixed(1) : "0.0";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Dispatched Events
          </span>
          <Send className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {totalEvents}
          </span>
          <span className="text-xs text-muted-foreground">stream events</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Active Event Types
          </span>
          <Tag className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {uniqueTypes}
          </span>
          <span className="text-xs text-muted-foreground">unique schemas</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Average Fanout Ratio
          </span>
          <Radio className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {avgFanout}x
          </span>
          <span className="text-xs text-muted-foreground">
            deliveries per event
          </span>
        </div>
      </Card>
    </div>
  );
}
