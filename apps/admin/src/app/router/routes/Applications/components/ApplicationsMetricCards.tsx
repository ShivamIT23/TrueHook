import { Layers, Radio, Send, Webhook } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AdminApplication } from "@/lib/types";

interface ApplicationsMetricCardsProps {
  applications: AdminApplication[];
}

export function ApplicationsMetricCards({
  applications,
}: ApplicationsMetricCardsProps) {
  const totalApps = applications.length;
  const totalEndpoints = applications.reduce(
    (sum, a) => sum + Number(a.endpoints_count || 0),
    0,
  );
  const totalEvents = applications.reduce(
    (sum, a) => sum + Number(a.events_count || 0),
    0,
  );
  const totalDeliveries = applications.reduce(
    (sum, a) => sum + Number(a.deliveries_count || 0),
    0,
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Applications
          </span>
          <Layers className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {totalApps}
          </span>
          <span className="text-xs text-muted-foreground">workspaces</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Active Endpoints
          </span>
          <Webhook className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {totalEndpoints}
          </span>
          <span className="text-xs text-muted-foreground">registered URLs</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Dispatched Events
          </span>
          <Send className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {totalEvents}
          </span>
          <span className="text-xs text-muted-foreground">events</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Deliveries
          </span>
          <Radio className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {totalDeliveries}
          </span>
          <span className="text-xs text-muted-foreground">deliveries</span>
        </div>
      </Card>
    </div>
  );
}
