import { Check, Code, Copy, Eye, Layers, Send } from "lucide-react";
import { useState } from "react";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { TableAppUserFilters } from "@/components/common/TableAppUserFilters";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import { Button } from "@/components/ui/button";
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
  const { users } = useAdminApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filtered = events.filter((ev) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      ev.id.toLowerCase().includes(q) ||
      ev.event_type_name.toLowerCase().includes(q) ||
      ev.application_name.toLowerCase().includes(q) ||
      ev.user_email.toLowerCase().includes(q);
    const matchesApp = !selectedAppId || ev.application_id === selectedAppId;
    const matchesUser =
      !selectedUserId ||
      (selectedUser ? ev.user_email === selectedUser.email : false);

    return matchesSearch && matchesApp && matchesUser;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={EVENTS_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filtered.length}
        totalCount={events.length}
        countLabel="events"
        extraFilters={
          <TableAppUserFilters
            selectedAppId={selectedAppId}
            onAppChange={setSelectedAppId}
            selectedUserId={selectedUserId}
            onUserChange={setSelectedUserId}
          />
        }
      />

      <div className="overflow-x-auto">
        <Table className="text-xs">
          <TableHeader className="bg-secondary2/40 text-muted-foreground">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Event ID
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application & Owner
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground md:table-cell">
                Payload Preview
              </TableHead>
              <TableHead className="py-3 px-4 text-center font-semibold text-muted-foreground">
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
              filtered.map((ev) => {
                const payloadPreview =
                  typeof ev.payload === "string"
                    ? ev.payload.slice(0, 48)
                    : JSON.stringify(ev.payload).slice(0, 48);

                return (
                  <TableRow
                    key={ev.id}
                    className="hover:bg-secondary2/30 transition-colors group cursor-pointer"
                    onClick={() => onInspectEvent(ev)}
                  >
                    <TableCell className="py-3 px-4 font-mono font-medium text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate max-w-[120px]">{ev.id}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(ev.id);
                          }}
                          className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                          title="Copy Event ID"
                        >
                          {copiedId === ev.id ? (
                            <Check className="h-3 w-3 text-primary" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </TableCell>

                    <TableCell className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">
                          {ev.application_name}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {ev.user_email}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="py-3 px-4 font-mono">
                      <span className="inline-flex items-center gap-1 rounded-none border border-border bg-secondary2 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                        <Layers className="h-3 w-3 text-primary" />
                        {ev.event_type_name}
                      </span>
                    </TableCell>

                    <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground md:table-cell max-w-xs truncate">
                      <div className="flex items-center gap-1.5">
                        <Code className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{payloadPreview}...</span>
                      </div>
                    </TableCell>

                    <TableCell className="py-3 px-4 text-center">
                      <span className="inline-flex items-center justify-center rounded-full bg-secondary2 px-2.5 py-0.5 text-xs font-semibold text-foreground border border-border">
                        {ev.deliveries_count}
                      </span>
                    </TableCell>

                    <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                      {formatEventDate(ev.created_at)}
                    </TableCell>

                    <TableCell className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectEvent(ev);
                        }}
                        className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                        title="Inspect Event"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
