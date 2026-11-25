import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminStatsAction, getAdminUsersAction, getSystemHealthAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SystemHealthStatus, SystemStats, TenantUser } from "@/lib/types";
import { OVERVIEW_CONSTANTS } from "../constant";
import { OverviewTelemetryCards } from "./OverviewTelemetryCards";
import { OverviewTenantsTable } from "./OverviewTenantsTable";

export function OverviewManager() {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [stats, setStats] = useState<SystemStats | undefined>(undefined);
  const [health, setHealth] = useState<SystemHealthStatus>({
    database: "healthy",
    nats: "healthy",
    workers: "healthy",
    timestamp: new Date().toISOString(),
  });
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const [usersRes, statsRes, healthRes] = await Promise.all([
        getAdminUsersAction(),
        getAdminStatsAction(),
        getSystemHealthAction(),
      ]);
      if (usersRes.error) {
        setError(usersRes.error);
      } else {
        setUsers(usersRes.users);
      }
      if (statsRes.stats) {
        setStats(statsRes.stats);
      }
      setHealth(healthRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load telemetry");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner / Operator Welcome & Refresh */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {OVERVIEW_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {OVERVIEW_CONSTANTS.BADGE}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {OVERVIEW_CONSTANTS.SUBTITLE}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isPending}
            className="h-9 gap-1.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-primary ${isPending ? "animate-spin" : ""}`}
            />
            <span>
              {isPending
                ? OVERVIEW_CONSTANTS.REFRESHING
                : OVERVIEW_CONSTANTS.REFRESH}
            </span>
          </Button>
        </div>
      </div>

      {/* Global Error Banner if any */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <XCircle className="h-5 w-5 shrink-0" />
          <div className="flex-1">
            <span className="font-medium">Backend Connection Notice: </span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* 4 Telemetry Metric Cards */}
      <OverviewTelemetryCards
        tenantsCount={users.length}
        stats={stats}
        health={health}
      />

      {/* Tenants Table */}
      <OverviewTenantsTable
        users={users}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}
