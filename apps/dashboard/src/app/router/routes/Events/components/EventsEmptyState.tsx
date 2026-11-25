"use client";

import { Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

interface EventsEmptyStateProps {
  searchQuery: string;
  selectedFilter: string;
  onClearFilters: () => void;
  onPublishEvent: () => void;
}

export function EventsEmptyState({
  searchQuery,
  selectedFilter,
  onClearFilters,
  onPublishEvent,
}: EventsEmptyStateProps) {
  const hasFilter = Boolean(searchQuery || selectedFilter);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-none bg-secondary2 text-muted-foreground">
        <Send className="h-6 w-6" />
      </div>
      <SubHeading
        as="h3"
        size="xs"
        variant="foreground"
        className="mt-4 text-sm font-semibold normal-case font-sans"
      >
        {hasFilter ? "No matching events" : "No webhook events published yet"}
      </SubHeading>
      <SubPara size="xs" className="mt-1 max-w-sm">
        {hasFilter
          ? "No events matched your current search filters. Try clearing or relaxing them."
          : "When your application publishes events, they will appear here along with destination delivery stats."}
      </SubPara>
      <div className="mt-5">
        {hasFilter ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="text-xs"
          >
            Clear Filters
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={onPublishEvent}
            className="text-xs gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Publish First Event</span>
          </Button>
        )}
      </div>
    </div>
  );
}
