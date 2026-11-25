"use client";

import { Plus, RefreshCw, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubPara } from "@/components/ui/sub-para";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import type { Application, EventItem, EventType } from "@/types";
import { EventDetailModal } from "./EventDetailModal";
import { PublishEventModal } from "./PublishEventModal";
import { EventMetricCards } from "./EventMetricCards";
import { EventsEmptyState } from "./EventsEmptyState";
import { EventsTable } from "./EventsTable";
import { useEventsQuery } from "../hooks/useEvents";

interface EventsManagerProps {
  application: Application | null;
  initialEvents?: EventItem[];
  totalEvents?: number;
  eventTypes?: EventType[];
}

export function EventsManager({
  application,
  initialEvents,
  totalEvents,
  eventTypes = [],
}: EventsManagerProps) {
  const applicationId = application?.id || "";
  const hasInitialData = Boolean(initialEvents && initialEvents.length > 0);

  const {
    data = { events: initialEvents || [], total: totalEvents || 0 },
    isLoading,
    isFetching,
    refetch,
  } = useEventsQuery(
    applicationId,
    hasInitialData
      ? {
          events: initialEvents!,
          total: totalEvents || 0,
        }
      : undefined
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventTypeFilter, setSelectedEventTypeFilter] = useState("");
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [inspectingEvent, setInspectingEvent] = useState<EventItem | null>(null);

  const filterOptions = [
    { value: "", label: "All Event Types" },
    ...eventTypes.map((et) => ({ value: et.id, label: et.name })),
  ];

  const selectedFilterOption =
    filterOptions.find((opt) => opt.value === selectedEventTypeFilter) ||
    filterOptions[0];

  const events = data.events;

  const filteredEvents = events.filter((evt) => {
    if (!evt) return false;
    const q = searchQuery.toLowerCase().trim();
    const id = evt.id?.toLowerCase() || "";
    const eventTypeName = evt.event_type_name?.toLowerCase() || "";
    const payloadStr = evt.payload
      ? JSON.stringify(evt.payload).toLowerCase()
      : "";

    const matchesSearch =
      !q ||
      id.includes(q) ||
      eventTypeName.includes(q) ||
      payloadStr.includes(q);

    const matchesType =
      !selectedEventTypeFilter ||
      evt.event_type_name === selectedEventTypeFilter ||
      evt.event_type_id === selectedEventTypeFilter;

    return matchesSearch && matchesType;
  });

  const totalDeliveriesDispatched = events.reduce(
    (acc, evt) => acc + (evt.deliveries_count || 0),
    0
  );
  const uniqueTypesCount = new Set(
    events.map((e) => e.event_type_name || e.event_type_id)
  ).size;
  const avgFanout =
    events.length > 0
      ? (totalDeliveriesDispatched / events.length).toFixed(1)
      : "0.0";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <PageHeader
        icon={Send}
        category="Event Stream & Fanout"
        title="Events"
        description="Publish webhook events, inspect payloads, and track fanout deliveries across your registered endpoints."
        application={application}
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching || !applicationId}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-canvas transition-all duration-150 cursor-pointer"
              title="Refresh events"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isFetching ? "animate-spin text-primary" : ""
                }`}
              />
            </Button>

            <Button
              size="sm"
              onClick={() => setIsPublishOpen(true)}
              disabled={!applicationId}
              className="h-9 gap-1.5 text-xs transition-all duration-150 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Publish Event</span>
            </Button>
          </div>
        }
      />

      {/* Overview Metric Cards */}
      {application && (
        <EventMetricCards
          totalEventsDispatched={totalDeliveriesDispatched}
          uniqueTypesCount={uniqueTypesCount}
          avgFanout={avgFanout}
        />
      )}

      {/* Main Content Area */}
      {application && (
        <div className="mt-6 border border-border bg-canvas shadow-xs">
          <TableSearchBar
            placeholder="Search by event ID, event type, or payload..."
            value={searchQuery}
            onChange={setSearchQuery}
            filteredCount={filteredEvents.length}
            totalCount={events.length}
            countLabel={events.length === 1 ? "event" : "events"}
            extraFilters={
              <>
                {eventTypes.length > 0 && (
                  <div className="w-48">
                    <Select
                      size="sm"
                      options={filterOptions}
                      value={selectedFilterOption}
                      onChange={(opt) =>
                        setSelectedEventTypeFilter(opt?.value || "")
                      }
                      placeholder="All Event Types"
                      isSearchable
                      aria-label="Filter events by type"
                    />
                  </div>
                )}

                {(searchQuery || selectedEventTypeFilter) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedEventTypeFilter("");
                    }}
                    className="h-8 text-xs"
                  >
                    Clear filters
                  </Button>
                )}
              </>
            }
          />

          {isLoading && events.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <SubPara size="xs" className="mt-3">
                Loading events stream...
              </SubPara>
            </div>
          ) : filteredEvents.length === 0 ? (
            <EventsEmptyState
              searchQuery={searchQuery}
              selectedFilter={selectedEventTypeFilter}
              onClearFilters={() => {
                setSearchQuery("");
                setSelectedEventTypeFilter("");
              }}
              onPublishEvent={() => setIsPublishOpen(true)}
            />
          ) : (
            <EventsTable
              events={filteredEvents}
              onInspect={setInspectingEvent}
            />
          )}
        </div>
      )}

      {/* Event Details Inspection Modal */}
      {inspectingEvent && (
        <EventDetailModal
          isOpen={Boolean(inspectingEvent)}
          applicationId={applicationId}
          event={inspectingEvent}
          onClose={() => setInspectingEvent(null)}
        />
      )}

      {/* Publish Event Dialog Modal */}
      {isPublishOpen && (
        <PublishEventModal
          isOpen={isPublishOpen}
          applicationId={applicationId}
          eventTypes={eventTypes}
          onClose={() => setIsPublishOpen(false)}
        />
      )}
    </div>
  );
}
