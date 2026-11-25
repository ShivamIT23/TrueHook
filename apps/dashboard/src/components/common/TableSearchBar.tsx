"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { XButton } from "@/components/ui/x-button";

export interface TableSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  totalCount?: number;
  filteredCount?: number;
  countLabel?: string;
  extraFilters?: ReactNode;
  className?: string;
}

export function TableSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  totalCount,
  filteredCount,
  countLabel = "registered",
  extraFilters,
  className = "",
}: TableSearchBarProps) {
  return (
    <div
      className={`flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="pl-9 text-xs"
          />
          {value && (
            <div className="absolute right-2 top-2">
              <XButton
                width={20}
                height={20}
                borderStyle="none"
                onClick={() => onChange("")}
                aria-label="Clear search"
              />
            </div>
          )}
        </div>
        {extraFilters}
      </div>

      {totalCount !== undefined && filteredCount !== undefined && (
        <span className="text-xs text-muted-foreground shrink-0">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {filteredCount}
          </span>{" "}
          of {totalCount} {countLabel}
        </span>
      )}
    </div>
  );
}
