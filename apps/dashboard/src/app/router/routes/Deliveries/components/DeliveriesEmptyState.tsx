"use client";

import { Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

interface DeliveriesEmptyStateProps {
  searchQuery: string;
  statusFilter: string;
  onClearFilters: () => void;
}

export function DeliveriesEmptyState({
  searchQuery,
  statusFilter,
  onClearFilters,
}: DeliveriesEmptyStateProps) {
  const hasFilter = Boolean(searchQuery || statusFilter !== "all");

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-none bg-secondary2 text-muted-foreground">
        <Activity className="h-6 w-6" />
      </div>
      <SubHeading
        as="h3"
        size="xs"
        variant="foreground"
        className="mt-4 text-sm font-semibold normal-case font-sans"
      >
        {hasFilter
          ? "No matching deliveries"
          : "No webhook deliveries recorded"}
      </SubHeading>
      <SubPara size="xs" className="mt-1 max-w-sm">
        {hasFilter
          ? "No webhook deliveries match your filter criteria. Try resetting your search query."
          : "Deliveries appear in real time as events are published and HTTP attempts are dispatched to endpoints."}
      </SubPara>
      {hasFilter && (
        <div className="mt-5">
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="text-xs"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
