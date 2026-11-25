import { AlertCircle, CheckCircle2, Clock, Radio, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminDelivery } from "@/lib/types";
import { formatDashboardDate } from "../constant";

interface DashboardRecentDeliveriesProps {
  deliveries: AdminDelivery[];
}

export function DashboardRecentDeliveries({
  deliveries,
}: DashboardRecentDeliveriesProps) {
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

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Recent HTTP Deliveries
          </h2>
        </div>
        <Link
          to="/deliveries"
          className="text-xs font-medium text-primary hover:underline transition-all duration-150 hover:scale-105 active:scale-[0.98]"
        >
          View all deliveries &rarr;
        </Link>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Destination URL
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Event Type
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground">
                Attempts
              </TableHead>
              <TableHead className="py-2.5 px-3 text-xs font-semibold text-muted-foreground text-right">
                Timestamp
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {deliveries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-xs text-muted-foreground"
                >
                  No recent deliveries logged
                </TableCell>
              </TableRow>
            ) : (
              deliveries.slice(0, 10).map((d) => (
                <TableRow
                  key={d.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-2 px-3">
                    {getStatusBadge(d.status)}
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="text-xs font-medium text-foreground">
                      {d.application_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="font-mono text-[11px] text-muted-foreground truncate max-w-[200px] block">
                      {d.endpoint_url}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3">
                    <span className="rounded bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground">
                      {d.event_type_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 px-3 font-mono text-xs text-muted-foreground">
                    {d.attempts}
                  </TableCell>
                  <TableCell className="py-2 px-3 text-right font-mono text-[11px] text-muted-foreground">
                    {formatDashboardDate(d.created_at)}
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
