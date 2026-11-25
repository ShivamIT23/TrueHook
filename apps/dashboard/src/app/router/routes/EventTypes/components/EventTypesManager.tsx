"use client";

import { Plus, Radio, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubPara } from "@/components/ui/sub-para";
import { PageHeader } from "@/components/common/PageHeader";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import type { Application, EventType } from "@/types";
import { CreateEventTypeModal } from "./CreateEventTypeModal";
import { DeleteEventTypeDialog } from "./DeleteEventTypeDialog";
import { EditEventTypeModal } from "./EditEventTypeModal";
import { EventTypeMetricCards } from "./EventTypeMetricCards";
import { EventTypesEmptyState } from "./EventTypesEmptyState";
import { EventTypesTable } from "./EventTypesTable";
import { useEventTypesQuery } from "../hooks/useEventTypes";

interface EventTypesManagerProps {
  application: Application | null;
  initialEventTypes?: EventType[];
}

export function EventTypesManager({
  application,
  initialEventTypes,
}: EventTypesManagerProps) {
  const applicationId = application?.id || "";

  const {
    data: eventTypes = [],
    isLoading,
    isFetching,
    refetch,
  } = useEventTypesQuery(applicationId, initialEventTypes);

  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEventType, setEditingEventType] = useState<EventType | null>(
    null
  );
  const [deletingEventType, setDeletingEventType] = useState<EventType | null>(
    null
  );

  const filteredEventTypes = eventTypes.filter((et) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      et.name.toLowerCase().includes(q) ||
      et.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <PageHeader
        icon={Radio}
        category="Schema & Registry"
        title="Event Types"
        description="Define and manage structured event identifiers published by your application."
        application={application}
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching || !applicationId}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-all duration-150 cursor-pointer"
              title="Refresh event types"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isFetching ? "animate-spin text-primary" : ""
                }`}
              />
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setIsCreateOpen(true)}
              disabled={!applicationId}
              className="h-9 gap-1.5 text-xs transition-all duration-150 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Event Type</span>
            </Button>
          </div>
        }
      />

      {/* Overview Metric Cards */}
      {application && (
        <EventTypeMetricCards totalCount={eventTypes.length} />
      )}

      {/* Main Content Area */}
      {application && (
        <div className="mt-6 border border-border bg-canvas shadow-xs">
          <TableSearchBar
            placeholder="Search by event name or description..."
            value={searchQuery}
            onChange={setSearchQuery}
            filteredCount={filteredEventTypes.length}
            totalCount={eventTypes.length}
            countLabel="registered"
          />

          {isLoading && eventTypes.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <SubPara size="xs" className="mt-3">
                Loading event types...
              </SubPara>
            </div>
          ) : filteredEventTypes.length === 0 ? (
            <EventTypesEmptyState
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery("")}
              onCreateEventType={() => setIsCreateOpen(true)}
            />
          ) : (
            <EventTypesTable
              eventTypes={filteredEventTypes}
              onEdit={setEditingEventType}
              onDelete={setDeletingEventType}
            />
          )}
        </div>
      )}

      {/* Modals & Dialogs */}
      {isCreateOpen && (
        <CreateEventTypeModal
          isOpen={isCreateOpen}
          applicationId={applicationId}
          onClose={() => setIsCreateOpen(false)}
        />
      )}

      {editingEventType && (
        <EditEventTypeModal
          isOpen={Boolean(editingEventType)}
          applicationId={applicationId}
          eventType={editingEventType}
          onClose={() => setEditingEventType(null)}
        />
      )}

      {deletingEventType && (
        <DeleteEventTypeDialog
          isOpen={Boolean(deletingEventType)}
          applicationId={applicationId}
          eventType={deletingEventType}
          onClose={() => setDeletingEventType(null)}
        />
      )}
    </div>
  );
}
