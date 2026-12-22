import { Code, Layers, Send } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { TableAppUserFilters } from "@/components/common/TableAppUserFilters";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminEvent } from "@/lib/types";
import { formatDashboardDate } from "../constant";

interface DashboardRecentEventsProps {
  events: AdminEvent[];
}

export function DashboardRecentEvents({ events }: DashboardRecentEventsProps) {
  const { users } = useAdminApp();
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filteredEvents = events.filter((ev) => {
    const matchApp = !selectedAppId || ev.application_id === selectedAppId;
    const matchUser =
      !selectedUserId ||
      (selectedUser ? ev.user_email === selectedUser.email : false);

    return matchApp && matchUser;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <div className="flex flex-col gap-3 p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Recent Emitted Events
            </h2>
          </div>
          <Link
            to="/events"
            className="text-xs font-medium text-primary hover:underline transition-all duration-150 hover:scale-105 active:scale-[0.98]"
          >
            View all events &rarr;
          </Link>
        </div>

        <TableAppUserFilters
          selectedAppId={selectedAppId}
          onAppChange={setSelectedAppId}
          selectedUserId={selectedUserId}
          onUserChange={setSelectedUserId}
        />
      </div>

      <div className="overflow-x-auto">
        <Table className="text-xs">
          <TableHeader className="bg-secondary2/40 text-muted-foreground">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Event ID
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application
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
              <TableHead className="hidden py-3 px-4 text-right font-semibold text-muted-foreground sm:table-cell">
                Dispatched
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filteredEvents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-xs text-muted-foreground"
                >
                  No recent events dispatched
                </TableCell>
              </TableRow>
            ) : (
              filteredEvents.slice(0, 10).map((ev) => (
                <TableRow
                  key={ev.id}
                  className="hover:bg-secondary2/30 transition-colors"
                >
                  <TableCell className="py-3 px-4 font-mono font-medium text-foreground">
                    <span className="truncate max-w-[120px] block">
                      {ev.id}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className="font-semibold text-foreground">
                      {ev.application_name}
                    </span>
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
                      <span className="truncate">
                        {typeof ev.payload === "string"
                          ? ev.payload
                          : JSON.stringify(ev.payload)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center">
                    <span className="inline-flex items-center justify-center rounded-full bg-secondary2 px-2.5 py-0.5 text-xs font-semibold text-foreground border border-border">
                      {ev.deliveries_count}
                    </span>
                  </TableCell>
                  <TableCell className="hidden py-3 px-4 text-right text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatDashboardDate(ev.created_at)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
