import { CheckCircle2, PauseCircle, Webhook } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AdminEndpoint } from "@/lib/types";

interface EndpointsMetricCardsProps {
  endpoints: AdminEndpoint[];
}

export function EndpointsMetricCards({ endpoints }: EndpointsMetricCardsProps) {
  const total = endpoints.length;
  const active = endpoints.filter((e) => e.enabled).length;
  const disabled = total - active;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Endpoints
          </span>
          <Webhook className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {total}
          </span>
          <span className="text-xs text-muted-foreground">registered</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Active Delivery
          </span>
          <CheckCircle2 className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {active}
          </span>
          <span className="text-xs text-muted-foreground">receiving events</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Paused / Disabled
          </span>
          <PauseCircle className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {disabled}
          </span>
          <span className="text-xs text-muted-foreground">inactive</span>
        </div>
      </Card>
    </div>
  );
}
