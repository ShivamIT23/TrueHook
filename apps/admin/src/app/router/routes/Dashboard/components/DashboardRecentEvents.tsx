import { Send } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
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
  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex items-center justify-between p-4 border-b border-border">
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

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Event ID
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Payload Preview
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Fanout
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground text-right">
                Dispatched
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {events.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-xs text-muted-foreground"
                >
                  No recent events dispatched
                </TableCell>
              </TableRow>
            ) : (
              events.slice(0, 10).map((ev) => (
                <TableRow
                  key={ev.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-2 px-3 font-mono text-[11px] text-primary">
                    <span className="truncate max-w-[120px] block">
                      {ev.id}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="text-xs font-medium text-foreground">
                      {ev.application_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="rounded bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground">
                      {ev.event_type_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="font-mono text-[11px] text-muted-foreground truncate max-w-[220px] block">
                      {typeof ev.payload === "string"
                        ? ev.payload
                        : JSON.stringify(ev.payload)}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3 font-mono text-xs text-muted-foreground">
                    {ev.deliveries_count} ep
                  </TableCell>
                  <TableCell className="py-2 px-3 text-right font-mono text-[11px] text-muted-foreground">
                    {formatDashboardDate(ev.created_at)}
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
