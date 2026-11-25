"use client";

import { Layers, Plus, RefreshCw, Webhook } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubPara } from "@/components/ui/sub-para";
import { PageHeader } from "@/components/common/PageHeader";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import type { Application, Endpoint, EventType } from "@/types";
import { CreateEndpointModal } from "./CreateEndpointModal";
import { DeleteEndpointDialog } from "./DeleteEndpointDialog";
import { EditEndpointModal } from "./EditEndpointModal";
import { EndpointMetricCards } from "./EndpointMetricCards";
import { EndpointsEmptyState } from "./EndpointsEmptyState";
import { EndpointsTable } from "./EndpointsTable";
import { useEndpointsQuery } from "../hooks/useEndpoints";
import { useEventTypesQuery } from "@/app/router/routes/EventTypes/hooks/useEventTypes";

interface EndpointsManagerProps {
  application: Application | null;
  initialEndpoints?: Endpoint[];
  eventTypes?: EventType[];
}

export function EndpointsManager({
  application,
  initialEndpoints,
  eventTypes = [],
}: EndpointsManagerProps) {
  const applicationId = application?.id || "";

  const {
    data: endpoints = [],
    isLoading,
    isFetching,
    refetch,
  } = useEndpointsQuery(applicationId, initialEndpoints);

  const { data: currentEventTypes = eventTypes } = useEventTypesQuery(
    applicationId,
    eventTypes
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<Endpoint | null>(null);
  const [deletingEndpoint, setDeletingEndpoint] = useState<Endpoint | null>(
    null
  );

  const filteredEndpoints = endpoints.filter((ep) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return ep.url.toLowerCase().includes(q);
  });

  const activeCount = endpoints.filter((ep) => ep.enabled).length;
  const disabledCount = endpoints.length - activeCount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <PageHeader
        icon={Webhook}
        category="Delivery Destinations"
        title="Webhook Endpoints"
        description="Configure destination URLs and signing secrets for automated HTTP webhook dispatches."
        application={application}
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching || !applicationId}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-all duration-150 cursor-pointer"
              title="Refresh endpoints"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isFetching ? "animate-spin text-primary" : ""
                }`}
              />
            </Button>

            <Button
              size="sm"
              onClick={() => setIsCreateOpen(true)}
              disabled={!applicationId}
              className="h-9 gap-1.5 text-xs transition-all duration-150 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Register Endpoint</span>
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
            Please create or select an active application from the switcher
            above to view and register webhook endpoints.
          </SubPara>
        </div>
      )}

      {/* Overview Metric Cards */}
      {application && (
        <EndpointMetricCards
          totalCount={endpoints.length}
          activeCount={activeCount}
          disabledCount={disabledCount}
        />
      )}

      {/* Main Content Area */}
      {application && (
        <div className="mt-6 border border-border bg-canvas shadow-xs">
          <TableSearchBar
            placeholder="Search endpoints by URL..."
            value={searchQuery}
            onChange={setSearchQuery}
            filteredCount={filteredEndpoints.length}
            totalCount={endpoints.length}
            countLabel="registered"
          />

          {isLoading && endpoints.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <SubPara size="xs" className="mt-3">
                Loading webhook endpoints...
              </SubPara>
            </div>
          ) : filteredEndpoints.length === 0 ? (
            <EndpointsEmptyState
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery("")}
              onCreateEndpoint={() => setIsCreateOpen(true)}
            />
          ) : (
            <EndpointsTable
              endpoints={filteredEndpoints}
              onEdit={setEditingEndpoint}
              onDelete={setDeletingEndpoint}
            />
          )}
        </div>
      )}

      {/* Modals & Dialogs */}
      {isCreateOpen && (
        <CreateEndpointModal
          isOpen={isCreateOpen}
          applicationId={applicationId}
          eventTypes={currentEventTypes}
          onClose={() => setIsCreateOpen(false)}
        />
      )}

      {editingEndpoint && (
        <EditEndpointModal
          isOpen={Boolean(editingEndpoint)}
          endpoint={editingEndpoint}
          applicationId={applicationId}
          eventTypes={currentEventTypes}
          onClose={() => setEditingEndpoint(null)}
        />
      )}

      {deletingEndpoint && (
        <DeleteEndpointDialog
          isOpen={Boolean(deletingEndpoint)}
          endpoint={deletingEndpoint}
          applicationId={applicationId}
          onClose={() => setDeletingEndpoint(null)}
        />
      )}
    </div>
  );
}
