import { RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminEventTypesAction } from "@/actions/admin";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminEventType } from "@/lib/types";
import { EVENT_TYPES_CONSTANTS } from "../constant";
import { EventTypesTable } from "./EventTypesTable";

export function EventTypesManager() {
  const { selectedAppId, selectedApplication } = useAdminApp();
  const [eventTypes, setEventTypes] = useState<AdminEventType[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await getAdminEventTypesAction();
      if (res.error) {
        setError(res.error);
      } else {
        setEventTypes(res.eventTypes);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event types");
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const displayedEventTypes = selectedAppId
    ? eventTypes.filter((et) => et.application_id === selectedAppId)
    : eventTypes;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {EVENT_TYPES_CONSTANTS.TITLE}
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {selectedApplication
                ? `${displayedEventTypes.length} for ${selectedApplication.name}`
                : `${eventTypes.length} GLOBAL`}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {EVENT_TYPES_CONSTANTS.SUBTITLE}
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
          <span>{isPending ? "Refreshing..." : "Refresh Event Types"}</span>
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

      <EventTypesTable
        eventTypes={displayedEventTypes}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}
