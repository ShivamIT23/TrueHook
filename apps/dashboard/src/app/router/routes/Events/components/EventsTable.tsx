"use client";

import { Check, Code, Copy, Eye, Layers } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { EventItem } from "@/types";
import { formatEventDate, getEventRelativeTime } from "../constant";

interface EventsTableProps {
  events: EventItem[];
  onInspect: (evt: EventItem) => void;
}

export function EventsTable({ events, onInspect }: EventsTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader className="bg-secondary2/40 text-muted-foreground">
          <TableRow className="border-b border-border hover:bg-transparent">
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Event ID
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Event Type
            </TableHead>
            <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground md:table-cell">
              Payload Preview
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground text-center">
              Deliveries
            </TableHead>
            <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground sm:table-cell">
              Dispatched
            </TableHead>
            <TableHead className="py-3 px-4 text-right font-semibold text-muted-foreground">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {events.map((evt) => {
            const isCopied = copiedId === evt.id;
            const payloadPreview = evt.payload
              ? JSON.stringify(evt.payload).slice(0, 48)
              : "{}";
            const relativeTime = getEventRelativeTime(evt.created_at);

            return (
              <TableRow
                key={evt.id}
                className="hover:bg-secondary2/30 transition-colors group cursor-pointer"
                onClick={() => onInspect(evt)}
              >
                <TableCell className="py-3 px-4 font-mono font-medium text-foreground">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate max-w-[120px]">{evt.id}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyId(evt.id);
                      }}
                      className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                      title="Copy Event ID"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3 text-primary" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 font-mono">
                  <span className="inline-flex items-center gap-1 rounded-none border border-border bg-secondary2 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                    <Layers className="h-3 w-3 text-primary" />
                    {evt.event_type_name || evt.event_type_id}
                  </span>
                </TableCell>

                <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground md:table-cell max-w-xs truncate">
                  <div className="flex items-center gap-1.5">
                    <Code className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate" title={JSON.stringify(evt.payload)}>
                      {payloadPreview}...
                    </span>
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 text-center">
                  <span className="inline-flex items-center justify-center rounded-full bg-secondary2 px-2.5 py-0.5 text-xs font-semibold text-foreground border border-border">
                    {evt.deliveries_count ?? 0}
                  </span>
                </TableCell>

                <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                  <div>{formatEventDate(evt.created_at)}</div>
                  {relativeTime && (
                    <div className="text-[10px] text-muted-foreground/70">
                      {relativeTime}
                    </div>
                  )}
                </TableCell>

                <TableCell className="py-3 px-4 text-right">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect(evt);
                    }}
                    className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                    title="Inspect Event"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
