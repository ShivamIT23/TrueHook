import { Check, Copy, Search, Tag } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminEventType } from "@/lib/types";
import { EVENT_TYPES_CONSTANTS, formatEventTypeDate } from "../constant";

interface EventTypesTableProps {
  eventTypes: AdminEventType[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function EventTypesTable({
  eventTypes,
  searchQuery,
  onSearchChange,
}: EventTypesTableProps) {
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedName(text);
    setTimeout(() => setCopiedName(null), 2000);
  };

  const filtered = eventTypes.filter((et) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      et.name.toLowerCase().includes(q) ||
      et.description.toLowerCase().includes(q) ||
      et.application_name.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Registered Event Types
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filtered.length} of {eventTypes.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            System-wide registry of all registered topic event names.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={EVENT_TYPES_CONSTANTS.SEARCH_PLACEHOLDER}
            className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Description
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground text-right">
                Created
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Tag className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {EVENT_TYPES_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {EVENT_TYPES_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((et) => (
                <TableRow
                  key={et.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(et.name)}
                      className="group flex items-center gap-1.5 font-mono text-xs text-foreground transition-all duration-150 hover:text-primary hover:scale-105 active:scale-[0.98] cursor-pointer"
                    >
                      <span className="rounded bg-secondary2 px-2 py-0.5 font-medium">
                        {et.name}
                      </span>
                      {copiedName === et.name ? (
                        <Check className="h-3 w-3 text-primary shrink-0" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                      )}
                    </button>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <span className="text-xs font-medium text-foreground">
                      {et.application_name}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 px-4 text-xs text-muted-foreground">
                    {et.description || "—"}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right font-mono text-xs text-muted-foreground">
                    {formatEventTypeDate(et.created_at)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
