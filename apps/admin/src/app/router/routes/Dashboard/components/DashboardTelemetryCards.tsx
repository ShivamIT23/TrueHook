import { Radio, Send, ShieldCheck, Webhook } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { SystemStats } from "@/lib/types";

interface DashboardTelemetryCardsProps {
  stats?: SystemStats;
}

export function DashboardTelemetryCards({ stats }: DashboardTelemetryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Metric 1: Active Endpoints */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Active Endpoints
          </span>
          <Webhook className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.active_endpoints : 0}
          </span>
          <span className="text-xs text-muted-foreground">
            / {stats ? stats.total_endpoints : 0} total
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>{stats ? stats.disabledEndpoints : 0} paused / inactive</span>
        </div>
      </Card>

      {/* Metric 2: Events Streamed */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Events Streamed
          </span>
          <Send className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.total_events : 0}
          </span>
          <span className="text-xs text-muted-foreground">dispatched</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>Real-time Fanout Engine</span>
        </div>
      </Card>

      {/* Metric 3: Total Deliveries */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            HTTP Deliveries
          </span>
          <Radio className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.total_deliveries : 0}
          </span>
          <span className="text-xs text-muted-foreground">attempts logged</span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-foreground font-medium">
            {stats ? stats.successful_deliveries : 0} OK
          </span>
          <span>•</span>
          <span className="text-destructive font-medium">
            {stats ? stats.failed_deliveries : 0} failed
          </span>
        </div>
      </Card>

      {/* Metric 4: Success Rate */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Delivery Success Rate
          </span>
          <ShieldCheck className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? `${stats.delivery_success_rate}%` : "100%"}
          </span>
          <span className="text-xs text-muted-foreground">
            avg {stats?.avg_latency_ms || 0}ms
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>HMAC-SHA256 Encrypted</span>
        </div>
      </Card>
    </div>
  );
}
