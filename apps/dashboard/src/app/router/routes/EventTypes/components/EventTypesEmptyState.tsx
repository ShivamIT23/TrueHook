"use client";

import { Plus, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

interface EventTypesEmptyStateProps {
  searchQuery: string;
  onClearSearch: () => void;
  onCreateEventType: () => void;
}

export function EventTypesEmptyState({
  searchQuery,
  onClearSearch,
  onCreateEventType,
}: EventTypesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-none bg-secondary2 text-muted-foreground">
        <Radio className="h-6 w-6" />
      </div>
      <SubHeading
        as="h3"
        size="xs"
        variant="foreground"
        className="mt-4 text-sm font-semibold normal-case font-sans"
      >
        {searchQuery
          ? "No matching event types"
          : "No event types configured yet"}
      </SubHeading>
      <SubPara size="xs" className="mt-1 max-w-sm">
        {searchQuery
          ? "No event types matched your search filter. Try clearing the search query."
          : "Event types define what notifications your application can emit. Register your first event type."}
      </SubPara>
      <div className="mt-5">
        {searchQuery ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearSearch}
            className="text-xs"
          >
            Clear Filter
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={onCreateEventType}
            className="text-xs gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create First Event Type</span>
          </Button>
        )}
      </div>
    </div>
  );
}
