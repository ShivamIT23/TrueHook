import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminDeliveriesAction } from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminDelivery } from "@/lib/types";
import { DELIVERIES_CONSTANTS } from "../constant";
import { DeliveriesTable } from "./DeliveriesTable";
import { DeliveryDetailModal } from "./DeliveryDetailModal";
import { DeliveryMetricCards } from "./DeliveryMetricCards";

export function DeliveriesManager() {
  const { selectedAppId, selectedApplication } = useAdminApp();
  const [deliveries, setDeliveries] = useState<AdminDelivery[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<AdminDelivery | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await getAdminDeliveriesAction(statusFilter, 100, 0);
      if (res.error) {
        setError(res.error);
      } else {
        setDeliveries(res.deliveries);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load deliveries");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  // Filter deliveries by selected application if set
  const displayedDeliveries = selectedAppId
    ? deliveries.filter((d) => d.application_id === selectedAppId)
    : deliveries;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {DELIVERIES_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {selectedApplication
                ? `${displayedDeliveries.length} for ${selectedApplication.name}`
                : `${deliveries.length} GLOBAL`}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {DELIVERIES_CONSTANTS.SUBTITLE}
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
          <span>{isPending ? "Refreshing..." : "Refresh Deliveries"}</span>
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

      <DeliveryMetricCards deliveries={displayedDeliveries} />

      <DeliveriesTable
        deliveries={displayedDeliveries}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onInspectDelivery={(d) => setSelectedDelivery(d)}
      />

      <DeliveryDetailModal
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
      />
    </div>
  );
}
