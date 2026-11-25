import {
  CheckCircle2,
  Database,
  Server,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { SystemHealthStatus, SystemStats } from "@/lib/types";

interface OverviewTelemetryCardsProps {
  tenantsCount: number;
  stats?: SystemStats;
  health: SystemHealthStatus;
}

export function OverviewTelemetryCards({
  tenantsCount,
  stats,
  health,
}: OverviewTelemetryCardsProps) {
  const isDbHealthy =
    health.database?.toLowerCase().includes("healthy") ||
    health.dbStatus === "connected";
  const isNatsHealthy =
    health.nats?.toLowerCase().includes("healthy") ||
    stats?.system_health?.nats === "healthy";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Metric 1: Registered Tenants */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Tenants
          </span>
          <Users className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.total_users : tenantsCount}
          </span>
          <span className="text-xs text-muted-foreground">registered users</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>PostgreSQL Active Users</span>
        </div>
      </Card>

      {/* Metric 2: Applications & Endpoints */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Platform Apps & Endpoints
          </span>
          <Database className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.total_applications : 0}
          </span>
          <span className="text-xs text-muted-foreground">
            apps ({stats ? stats.total_endpoints : 0} endpoints)
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          {isDbHealthy ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
          ) : (
            <XCircle className="h-3.5 w-3.5 text-destructive" />
          )}
          <span>Database Pool: {isDbHealthy ? "Operational" : "Degraded"}</span>
        </div>
      </Card>

      {/* Metric 3: NATS Broker */}
      <Card className="rounded-xl border-border bg-canvas p-5 shadow-sm transition-all duration-150 hover:border-primary/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            NATS JetStream Broker
          </span>
          <Server className="h-4 w-4 text-primary" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-foreground">
            {stats ? stats.total_deliveries : 0}
          </span>
          <span className="text-xs text-muted-foreground">total deliveries</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <Badge
            variant="outline"
            className={
              isNatsHealthy
                ? "border-primary/30 bg-primary/10 text-primary text-[10px]"
                : "border-destructive/30 bg-destructive/10 text-destructive text-[10px]"
            }
          >
            {isNatsHealthy ? "Cluster Connected" : "Connection Degraded"}
          </Badge>
        </div>
      </Card>

      {/* Metric 4: Success Rate & Latency */}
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
          <span>At-Least-Once Delivery SLA</span>
        </div>
      </Card>
    </div>
  );
}
