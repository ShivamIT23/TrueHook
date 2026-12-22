import {
  CheckCircle2,
  Clock,
  Globe,
  Radio,
  RefreshCw,
  XCircle,
} from "lucide-react";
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
import type { AdminDelivery } from "@/lib/types";
import { formatDashboardDate } from "../constant";

interface DashboardRecentDeliveriesProps {
  deliveries: AdminDelivery[];
}

export function DashboardRecentDeliveries({
  deliveries,
}: DashboardRecentDeliveriesProps) {
  const { applications, users } = useAdminApp();
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filteredDeliveries = deliveries.filter((d) => {
    const matchApp = !selectedAppId || d.application_id === selectedAppId;
    const ownerApp = selectedUserId
      ? applications.find((a) => a.id === d.application_id)
      : undefined;
    const matchUser =
      !selectedUserId ||
      (ownerApp
        ? ownerApp.user_id === selectedUserId ||
          (selectedUser ? ownerApp.user_email === selectedUser.email : false)
        : false);

    return matchApp && matchUser;
  });

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
            <CheckCircle2 className="h-3 w-3" />
            <span>Success</span>
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-[10px] font-semibold text-destructive">
            <XCircle className="h-3 w-3" />
            <span>Failed</span>
          </span>
        );
      case "retrying":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary2 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>Retrying</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary2 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
            <Clock className="h-3 w-3" />
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <div className="flex flex-col gap-3 p-4 border-b border-border">
        <div className="flex items-center justify-between">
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
                Status
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application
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
              <TableHead className="hidden py-3 px-4 text-right font-semibold text-muted-foreground sm:table-cell">
                Dispatched
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filteredDeliveries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-xs text-muted-foreground"
                >
                  No recent deliveries logged
                </TableCell>
              </TableRow>
            ) : (
              filteredDeliveries.slice(0, 10).map((d) => (
                <TableRow
                  key={d.id}
                  className="hover:bg-secondary2/30 transition-colors"
                >
                  <TableCell className="py-3 px-4 whitespace-nowrap">
                    {getStatusBadge(d.status)}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className="font-semibold text-foreground">
                      {d.application_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-mono font-medium text-foreground max-w-xs truncate">
                    <div className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate" title={d.endpoint_url}>
                        {d.endpoint_url}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-mono">
                    <span className="text-[11px] font-semibold text-foreground">
                      {d.event_type_name}
                    </span>
                  </TableCell>
                  <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground md:table-cell">
                    {d.attempts}
                  </TableCell>
                  <TableCell className="hidden py-3 px-4 text-right text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatDashboardDate(d.created_at)}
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
