"use client";

import { Plus, Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";

interface EndpointsEmptyStateProps {
  searchQuery: string;
  onClearSearch: () => void;
  onCreateEndpoint: () => void;
}

export function EndpointsEmptyState({
  searchQuery,
  onClearSearch,
  onCreateEndpoint,
}: EndpointsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-none bg-secondary2 text-muted-foreground">
        <Webhook className="h-6 w-6" />
      </div>
      <SubHeading
        as="h3"
        size="xs"
        variant="foreground"
        className="mt-4 text-sm font-semibold normal-case font-sans"
      >
        {searchQuery
          ? "No matching endpoints"
          : "No webhook endpoints registered"}
      </SubHeading>
      <SubPara size="xs" className="mt-1 max-w-sm">
        {searchQuery
          ? "No endpoints matched your search filter. Try clearing the query."
          : "Webhook endpoints receive HTTP POST event dispatches from TrueHook. Register your first destination URL."}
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
            onClick={onCreateEndpoint}
            className="text-xs gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Register First Endpoint</span>
          </Button>
        )}
      </div>
    </div>
  );
}
