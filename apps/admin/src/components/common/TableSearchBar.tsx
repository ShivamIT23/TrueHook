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
  secondaryFilters?: ReactNode;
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
  secondaryFilters,
  className = "",
}: TableSearchBarProps) {
  return (
    <div
      className={`flex flex-col gap-3 border-b border-border p-4 ${className}`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 pl-9 pr-8 text-xs"
            />
            {value && (
              <div className="absolute right-2 top-1.5">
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
          <span className="text-xs text-muted-foreground shrink-0 whitespace-nowrap">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filteredCount}
            </span>{" "}
            of {totalCount} {countLabel}
          </span>
        )}
      </div>

      {secondaryFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {secondaryFilters}
        </div>
      )}
    </div>
  );
}
