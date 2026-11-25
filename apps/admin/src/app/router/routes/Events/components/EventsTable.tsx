import { Check, Copy, ExternalLink, Search, Send } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { AdminEvent } from "@/lib/types";
import { EVENTS_CONSTANTS, formatEventDate } from "../constant";

interface EventsTableProps {
  events: AdminEvent[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onInspectEvent: (event: AdminEvent) => void;
}

export function EventsTable({
  events,
  searchQuery,
  onSearchChange,
  onInspectEvent,
}: EventsTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = events.filter((ev) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      ev.id.toLowerCase().includes(q) ||
      ev.event_type_name.toLowerCase().includes(q) ||
      ev.application_name.toLowerCase().includes(q) ||
      ev.user_email.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Event Stream Audit
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filtered.length} of {events.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Dispatched payload records across all applications.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={EVENTS_CONSTANTS.SEARCH_PLACEHOLDER}
            className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Event ID
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application & Owner
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Payload
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Fanout
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Timestamp
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground text-right">
                Inspect
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Send className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {EVENTS_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {EVENTS_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((ev) => (
                <TableRow
                  key={ev.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(ev.id)}
                      className="group flex items-center gap-1.5 font-mono text-[11px] text-primary transition-all duration-150 hover:underline hover:scale-105 active:scale-[0.98] cursor-pointer"
                    >
                      <span className="truncate max-w-[120px]">{ev.id}</span>
                      {copiedId === ev.id ? (
                        <Check className="h-3 w-3 text-primary shrink-0" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                      )}
                    </button>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-foreground">
                        {ev.application_name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {ev.user_email}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <span className="rounded bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground font-medium">
                      {ev.event_type_name}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-[11px] text-muted-foreground">
                    <span className="truncate max-w-[200px] block">
                      {typeof ev.payload === "string"
                        ? ev.payload
                        : JSON.stringify(ev.payload)}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {ev.deliveries_count} ep
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {formatEventDate(ev.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onInspectEvent(ev)}
                      className="h-7 gap-1 px-2.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                    >
                      <span>View</span>
                      <ExternalLink className="h-3 w-3" />
                    </Button>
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
