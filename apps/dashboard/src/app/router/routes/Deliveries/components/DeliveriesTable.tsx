"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DeliveryItem } from "@/types";
import { formatDeliveryDate, getDeliveryRelativeTime } from "../constant";

interface DeliveriesTableProps {
  deliveries: DeliveryItem[];
  onInspect: (delivery: DeliveryItem) => void;
  onReplay: (deliveryId: string) => void;
  isReplayingId?: string | null;
}

export function DeliveriesTable({
  deliveries,
  onInspect,
  onReplay,
  isReplayingId,
}: DeliveriesTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader className="bg-secondary2/40 text-muted-foreground">
          <TableRow className="border-b border-border hover:bg-transparent">
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Destination URL
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Event
            </TableHead>
            <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground md:table-cell">
              Attempts
            </TableHead>
            <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground lg:table-cell">
              Latency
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
          {deliveries.map((delivery) => {
            const isSuccess = delivery.status === "success";
            const isFailed = delivery.status === "failed";
            const isPending = delivery.status === "pending";
            const relativeTime = getDeliveryRelativeTime(delivery.created_at);
            const isThisReplaying = isReplayingId === delivery.id;

            return (
              <TableRow
                key={delivery.id}
                className="hover:bg-secondary2/30 transition-colors group cursor-pointer"
                onClick={() => onInspect(delivery)}
              >
                <TableCell className="py-3 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {isSuccess ? (
                      <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{delivery.status_code || 200} OK</span>
                      </span>
                    ) : isFailed ? (
                      <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-[10px] font-semibold text-destructive">
                        <XCircle className="h-3 w-3" />
                        <span>{delivery.status_code || "ERR"}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-secondary2 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                        <Clock className="h-3 w-3 animate-spin" />
                        <span>Pending</span>
                      </span>
                    )}
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 font-mono font-medium text-foreground max-w-xs truncate">
                  <div className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate" title={delivery.endpoint_url}>
                      {delivery.endpoint_url}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 font-mono">
                  <span className="text-[11px] font-semibold text-foreground">
                    {delivery.event_type}
                  </span>
                </TableCell>

                <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground md:table-cell">
                  <span className="inline-flex items-center gap-1">
                    <span className="font-semibold text-foreground">
                      {delivery.attempts}
                    </span>
                    <span>/ 5</span>
                  </span>
                </TableCell>

                <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground lg:table-cell whitespace-nowrap">
                  {delivery.duration_ms ? `${delivery.duration_ms}ms` : "-"}
                </TableCell>

                <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                  <div>{formatDeliveryDate(delivery.created_at)}</div>
                  {relativeTime && (
                    <div className="text-[10px] text-muted-foreground/70">
                      {relativeTime}
                    </div>
                  )}
                </TableCell>

                <TableCell className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        onReplay(delivery.id);
                      }}
                      disabled={isThisReplaying}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Replay Delivery"
                    >
                      {isThisReplaying ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspect(delivery);
                      }}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Inspect Delivery"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
