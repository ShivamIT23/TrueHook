import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminEventsAction } from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminEvent } from "@/lib/types";
import { EVENTS_CONSTANTS } from "../constant";
import { EventDetailModal } from "./EventDetailModal";
import { EventsMetricCards } from "./EventsMetricCards";
import { EventsTable } from "./EventsTable";

export function EventsManager() {
  const { selectedAppId, selectedApplication } = useAdminApp();
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<AdminEvent | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await getAdminEventsAction(100, 0);
      if (res.error) {
        setError(res.error);
      } else {
        setEvents(res.events);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter events by selected application if set
  const displayedEvents = selectedAppId
    ? events.filter((e) => e.application_id === selectedAppId)
    : events;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {EVENTS_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {selectedApplication
                ? `${displayedEvents.length} for ${selectedApplication.name}`
                : `${events.length} GLOBAL`}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {EVENTS_CONSTANTS.SUBTITLE}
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
          <span>{isPending ? "Refreshing..." : "Refresh Events"}</span>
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

      <EventsMetricCards events={displayedEvents} />

      <EventsTable
        events={displayedEvents}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onInspectEvent={(ev) => setSelectedEvent(ev)}
      />

      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
