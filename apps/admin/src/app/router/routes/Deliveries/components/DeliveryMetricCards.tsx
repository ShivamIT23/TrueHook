import { AlertCircle, CheckCircle2, Clock, Radio } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AdminDelivery } from "@/lib/types";

interface DeliveryMetricCardsProps {
  deliveries: AdminDelivery[];
}

export function DeliveryMetricCards({ deliveries }: DeliveryMetricCardsProps) {
  const total = deliveries.length;
  const success = deliveries.filter((d) => d.status.toLowerCase() === "success").length;
  const failed = deliveries.filter((d) => d.status.toLowerCase() === "failed").length;
  const inFlight = deliveries.filter(
    (d) =>
      d.status.toLowerCase() === "pending" ||
      d.status.toLowerCase() === "retrying" ||
      d.status.toLowerCase() === "delivering",
  ).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Deliveries
          </span>
          <Radio className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {total}
          </span>
          <span className="text-xs text-muted-foreground">attempts</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Delivered Successfully
          </span>
          <CheckCircle2 className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {success}
          </span>
          <span className="text-xs text-muted-foreground">2xx responses</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Failed Deliveries
          </span>
          <AlertCircle className="h-4 w-4 text-destructive" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-destructive">
            {failed}
          </span>
          <span className="text-xs text-muted-foreground">exhausted</span>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            In-Flight / Retrying
          </span>
          <Clock className="h-4 w-4 text-amber-500" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-amber-500">
            {inFlight}
          </span>
          <span className="text-xs text-muted-foreground">queued</span>
        </div>
      </Card>
    </div>
  );
}
