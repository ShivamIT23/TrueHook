import { Layers, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getAdminApplicationDashboardAction,
  getAdminDeliveriesAction,
  getAdminEventsAction,
  getAdminStatsAction,
} from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminDelivery, AdminEvent, SystemStats } from "@/lib/types";
import { DASHBOARD_CONSTANTS } from "../constant";
import { DashboardRecentDeliveries } from "./DashboardRecentDeliveries";
import { DashboardRecentEvents } from "./DashboardRecentEvents";
import { DashboardTelemetryCards } from "./DashboardTelemetryCards";

export function DashboardManager() {
  const { selectedAppId, selectedApplication, setSelectedAppId } = useAdminApp();
  const [stats, setStats] = useState<SystemStats | undefined>(undefined);
  const [recentDeliveries, setRecentDeliveries] = useState<AdminDelivery[]>([]);
  const [recentEvents, setRecentEvents] = useState<AdminEvent[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      if (selectedAppId) {
        // Fetch specific application's full dashboard
        const res = await getAdminApplicationDashboardAction(selectedAppId);
        if (res.error) {
          setError(res.error);
        } else if (res.dashboard) {
          setStats(res.dashboard.stats);
          setRecentDeliveries(res.dashboard.recent_deliveries || []);
          setRecentEvents(res.dashboard.recent_events || []);
        }
      } else {
        // Fetch global fleet dashboard
        const [statsRes, delivsRes, eventsRes] = await Promise.all([
          getAdminStatsAction(),
          getAdminDeliveriesAction("", 15, 0),
          getAdminEventsAction(15, 0),
        ]);
        if (statsRes.stats) {
          setStats(statsRes.stats);
        }
        if (delivsRes.deliveries) {
          setRecentDeliveries(delivsRes.deliveries);
        }
        if (eventsRes.events) {
          setRecentEvents(eventsRes.events);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedAppId]);

  return (
    <div className="space-y-6">
      {/* Scope Banner & Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {DASHBOARD_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {selectedApplication ? selectedApplication.name : "GLOBAL FLEET"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {selectedApplication
              ? `${DASHBOARD_CONSTANTS.APP_SUBTITLE} (Owner: ${selectedApplication.user_email})`
              : DASHBOARD_CONSTANTS.GLOBAL_SUBTITLE}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedApplication && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedAppId(null)}
              className="h-9 gap-1.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Back to Global Fleet</span>
            </Button>
          )}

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
            <span>{isPending ? "Refreshing..." : "Refresh Telemetry"}</span>
          </Button>
        </div>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <XCircle className="h-5 w-5 shrink-0" />
          <div className="flex-1">
            <span className="font-medium">Notice: </span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* 4 Telemetry Metric Cards */}
      <DashboardTelemetryCards stats={stats} />

      {/* Side-by-side or stacked recent deliveries and events */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DashboardRecentDeliveries deliveries={recentDeliveries} />
        <DashboardRecentEvents events={recentEvents} />
      </div>
    </div>
  );
}
