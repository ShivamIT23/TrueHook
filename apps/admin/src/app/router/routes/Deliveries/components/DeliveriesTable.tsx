import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Radio,
  RefreshCw,
  Search,
} from "lucide-react";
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
import type { AdminDelivery } from "@/lib/types";
import { DELIVERIES_CONSTANTS, formatDeliveryDate } from "../constant";

interface DeliveriesTableProps {
  deliveries: AdminDelivery[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (s: string) => void;
  onInspectDelivery: (d: AdminDelivery) => void;
}

export function DeliveriesTable({
  deliveries,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onInspectDelivery,
}: DeliveriesTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return (
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary text-[10px] font-mono uppercase inline-flex items-center gap-1"
          >
            <CheckCircle2 className="h-2.5 w-2.5" />
            Success
          </Badge>
        );
      case "failed":
        return (
          <Badge
            variant="outline"
            className="border-destructive/40 bg-destructive/10 text-destructive text-[10px] font-mono uppercase inline-flex items-center gap-1"
          >
            <AlertCircle className="h-2.5 w-2.5" />
            Failed
          </Badge>
        );
      case "retrying":
        return (
          <Badge
            variant="outline"
            className="border-amber-500/40 bg-amber-500/10 text-amber-500 text-[10px] font-mono uppercase inline-flex items-center gap-1"
          >
            <RefreshCw className="h-2.5 w-2.5 animate-spin" />
            Retrying
          </Badge>
        );
      default:
        return (
          <Badge
            variant="outline"
            className="border-border bg-secondary2/40 text-muted-foreground text-[10px] font-mono uppercase inline-flex items-center gap-1"
          >
            <Clock className="h-2.5 w-2.5" />
            {status}
          </Badge>
        );
    }
  };

  const filtered = deliveries.filter((d) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      d.endpoint_url.toLowerCase().includes(q) ||
      d.application_name.toLowerCase().includes(q) ||
      d.event_type_name.toLowerCase().includes(q);
    const matchStatus =
      !statusFilter || d.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Delivery Execution Pipeline
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filtered.length} of {deliveries.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Complete records of dispatch attempts across endpoints.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          {/* Status Segment Filters */}
          <div className="flex items-center rounded-lg border border-border bg-background p-0.5 text-xs">
            {["all", "success", "failed", "retrying"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onStatusFilterChange(st === "all" ? "" : st)}
                className={`rounded px-2.5 py-1 text-xs font-medium uppercase transition-colors capitalize ${
                  (st === "all" && !statusFilter) || statusFilter === st
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={DELIVERIES_CONSTANTS.SEARCH_PLACEHOLDER}
              className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Destination URL
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Attempts
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Dispatched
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
                    <Radio className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {DELIVERIES_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {DELIVERIES_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((d) => (
                <TableRow
                  key={d.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    {getStatusBadge(d.status)}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className="text-xs font-semibold text-foreground">
                      {d.application_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    <span className="truncate max-w-[220px] block">
                      {d.endpoint_url}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className="rounded bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground font-medium">
                      {d.event_type_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {d.attempts}
                  </TableCell>
                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {formatDeliveryDate(d.created_at)}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onInspectDelivery(d)}
                      className="h-7 gap-1 px-2.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                    >
                      <span>Diagnose</span>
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
