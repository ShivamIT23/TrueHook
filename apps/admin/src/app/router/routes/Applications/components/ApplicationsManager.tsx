import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminApplicationsAction } from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminApplication } from "@/lib/types";
import { APPLICATIONS_CONSTANTS } from "../constant";
import { ApplicationsMetricCards } from "./ApplicationsMetricCards";
import { ApplicationsTable } from "./ApplicationsTable";

export function ApplicationsManager() {
  const { refreshApplications } = useAdminApp();
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await getAdminApplicationsAction();
      if (res.error) {
        setError(res.error);
      } else {
        setApplications(res.applications);
      }
      await refreshApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load applications");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {APPLICATIONS_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {applications.length} APPS
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {APPLICATIONS_CONSTANTS.SUBTITLE}
          </p>
        </div>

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
          <span>{isPending ? "Refreshing..." : "Refresh Applications"}</span>
        </Button>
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

      {/* Metric Cards */}
      <ApplicationsMetricCards applications={applications} />

      {/* Applications Directory Table */}
      <ApplicationsTable
        applications={applications}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}
