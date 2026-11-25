"use client";

import { Activity, Layers, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SubPara } from "@/components/ui/sub-para";
import { PageHeader } from "@/components/common/PageHeader";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import type { Application, DeliveryItem } from "@/types";
import { DeliveryDetailModal } from "./DeliveryDetailModal";
import { DeliveryMetricCards } from "./DeliveryMetricCards";
import { DeliveriesEmptyState } from "./DeliveriesEmptyState";
import { DeliveriesTable } from "./DeliveriesTable";
import {
  useDeliveriesQuery,
  useReplayDeliveryMutation,
} from "../hooks/useDeliveries";

interface DeliveriesManagerProps {
  application: Application | null;
  initialDeliveries?: DeliveryItem[];
  totalDeliveries?: number;
}

export function DeliveriesManager({
  application,
  initialDeliveries,
  totalDeliveries,
}: DeliveriesManagerProps) {
  const applicationId = application?.id || "";
  const hasInitialData = Boolean(
    initialDeliveries && initialDeliveries.length > 0
  );

  const {
    data = {
      deliveries: initialDeliveries || [],
      total: totalDeliveries || 0,
    },
    isLoading,
    isFetching,
    refetch,
  } = useDeliveriesQuery(
    applicationId,
    hasInitialData
      ? {
          deliveries: initialDeliveries!,
          total: totalDeliveries || 0,
        }
      : undefined
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";
  const statusFilter = searchParams.get("status") || "all";

  const [inspectingDelivery, setInspectingDelivery] =
    useState<DeliveryItem | null>(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);

  const replayMutation = useReplayDeliveryMutation(applicationId);

  const handleSearchChange = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set("q", val);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const handleStatusChange = (status: string) => {
    const next = new URLSearchParams(searchParams);
    if (status && status !== "all") next.set("status", status);
    else next.delete("status");
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("q");
    next.delete("status");
    setSearchParams(next, { replace: true });
  };

  const deliveries = data.deliveries;

  const filteredDeliveries = deliveries.filter((item) => {
    if (!item) return false;
    const q = searchQuery.toLowerCase().trim();
    const url = item.endpoint_url?.toLowerCase() || "";
    const type = item.event_type?.toLowerCase() || "";
    const id = item.id?.toLowerCase() || "";
    const matchesSearch =
      !q || url.includes(q) || type.includes(q) || id.includes(q);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "success" && item.status === "success") ||
      (statusFilter === "failed" && item.status === "failed") ||
      (statusFilter === "pending" && item.status === "pending");

    return matchesSearch && matchesStatus;
  });

  const successCount = deliveries.filter((d) => d.status === "success").length;
  const failedCount = deliveries.filter((d) => d.status === "failed").length;
  const pendingCount = deliveries.filter((d) => d.status === "pending").length;

  const avgLatencyMs =
    deliveries.length > 0
      ? Math.round(
          deliveries.reduce((acc, d) => acc + (d.duration_ms || 0), 0) /
            deliveries.length
        )
      : 0;

  const handleReplay = async (deliveryId: string) => {
    setReplayingId(deliveryId);
    try {
      await replayMutation.mutateAsync(deliveryId);
    } catch {
      // Mutation handles error state
    } finally {
      setReplayingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <PageHeader
        icon={Activity}
        category="Delivery Telemetry & Pipeline"
        title="Webhook Deliveries"
        description="Inspect real-time HTTP delivery attempts, response status codes, latencies, and manual replay triggers."
        application={application}
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching || !applicationId}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-canvas transition-all duration-150 cursor-pointer"
              title="Refresh deliveries"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isFetching ? "animate-spin text-primary" : ""
                }`}
              />
              <span
                className={`hidden sm:inline text-muted-foreground ${
                  isFetching && "text-secondary"
                }`}
              >
                Refresh
              </span>
            </Button>
          </div>
        }
      />

      {/* No Application Warning Banner */}
      {!application && (
        <div className="mt-6 rounded-none border border-border bg-secondary2/50 p-4 text-sm text-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Layers className="h-4 w-4" />
            <span>No Application Context</span>
          </div>
          <SubPara size="xs" className="mt-1">
            Please create or select an active application to view webhook
            delivery attempts.
          </SubPara>
        </div>
      )}

      {/* Overview Metrics Cards */}
      {application && (
        <DeliveryMetricCards
          totalDeliveries={deliveries.length}
          successCount={successCount}
          failedCount={failedCount}
          avgLatencyMs={avgLatencyMs}
        />
      )}

      {/* Main Content Area */}
      {application && (
        <div className="mt-6 border border-border bg-canvas shadow-xs">
          <TableSearchBar
            placeholder="Search by URL, event type, or delivery ID..."
            value={searchQuery}
            onChange={handleSearchChange}
            filteredCount={filteredDeliveries.length}
            totalCount={deliveries.length}
            countLabel="deliveries"
            extraFilters={
              <>
                {/* Status Segment Control */}
                <div className="flex items-center rounded-none border border-border bg-secondary2/40 p-1 gap-1">
                  {[
                    { id: "all", label: "All", count: deliveries.length },
                    { id: "success", label: "Success", count: successCount },
                    { id: "failed", label: "Failed", count: failedCount },
                    { id: "pending", label: "Pending", count: pendingCount },
                  ].map((tab) => (
                    <Button
                      key={tab.id}
                      type="button"
                      variant={statusFilter === tab.id ? "default" : "ghost"}
                      size="sm"
                      onClick={() => handleStatusChange(tab.id)}
                      className="h-7 gap-1.5 px-3 text-xs"
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                          statusFilter === tab.id
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-secondary2 text-muted-foreground"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </Button>
                  ))}
                </div>

                {(searchQuery || statusFilter !== "all") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearFilters}
                    className="h-7 text-xs"
                  >
                    Clear filters
                  </Button>
                )}
              </>
            }
          />

          {isLoading && deliveries.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <SubPara size="xs" className="mt-3">
                Loading webhook deliveries...
              </SubPara>
            </div>
          ) : filteredDeliveries.length === 0 ? (
            <DeliveriesEmptyState
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <DeliveriesTable
              deliveries={filteredDeliveries}
              onInspect={setInspectingDelivery}
              onReplay={handleReplay}
              isReplayingId={replayingId}
            />
          )}
        </div>
      )}

      {/* Delivery Inspection Detail Modal */}
      {inspectingDelivery && (
        <DeliveryDetailModal
          isOpen={Boolean(inspectingDelivery)}
          applicationId={applicationId}
          delivery={inspectingDelivery}
          onClose={() => setInspectingDelivery(null)}
        />
      )}
    </div>
  );
}
