import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminEndpointsAction } from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminEndpoint } from "@/lib/types";
import { ENDPOINTS_CONSTANTS } from "../constant";
import { EndpointsMetricCards } from "./EndpointsMetricCards";
import { EndpointsTable } from "./EndpointsTable";

export function EndpointsManager() {
  const { selectedAppId, selectedApplication } = useAdminApp();
  const [endpoints, setEndpoints] = useState<AdminEndpoint[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await getAdminEndpointsAction();
      if (res.error) {
        setError(res.error);
      } else {
        setEndpoints(res.endpoints);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load endpoints");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter by selected application if set
  const displayedEndpoints = selectedAppId
    ? endpoints.filter((e) => e.application_id === selectedAppId)
    : endpoints;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {ENDPOINTS_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {selectedApplication
                ? `${displayedEndpoints.length} for ${selectedApplication.name}`
                : `${endpoints.length} GLOBAL`}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {ENDPOINTS_CONSTANTS.SUBTITLE}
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
          <span>{isPending ? "Refreshing..." : "Refresh Endpoints"}</span>
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <XCircle className="h-5 w-5 shrink-0" />
          <div className="flex-1">
            <span className="font-medium">Notice: </span>
            <span>{error}</span>
          </div>
        </div>
      )}

      <EndpointsMetricCards endpoints={displayedEndpoints} />

      <EndpointsTable
        endpoints={displayedEndpoints}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}
