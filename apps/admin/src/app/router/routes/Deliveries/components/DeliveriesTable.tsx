import {
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  Radio,
  RefreshCw,
  XCircle,
} from "lucide-react";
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
  const { applications, users } = useAdminApp();
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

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

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filtered = deliveries.filter((d) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      d.endpoint_url.toLowerCase().includes(q) ||
      d.application_name.toLowerCase().includes(q) ||
      d.event_type_name.toLowerCase().includes(q);
    const matchStatus =
      !statusFilter || d.status.toLowerCase() === statusFilter.toLowerCase();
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

    return matchSearch && matchStatus && matchApp && matchUser;
  });

  const successCount = deliveries.filter(
    (d) => d.status.toLowerCase() === "success",
  ).length;
  const failedCount = deliveries.filter(
    (d) => d.status.toLowerCase() === "failed",
  ).length;
  const retryingCount = deliveries.filter(
    (d) => d.status.toLowerCase() === "retrying",
  ).length;

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={DELIVERIES_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filtered.length}
        totalCount={deliveries.length}
        countLabel="deliveries"
        extraFilters={
          <TableAppUserFilters
            selectedAppId={selectedAppId}
            onAppChange={setSelectedAppId}
            selectedUserId={selectedUserId}
            onUserChange={setSelectedUserId}
          />
        }
        secondaryFilters={
          <div className="flex items-center rounded-none border border-border bg-secondary2/40 p-1 gap-1">
            {[
              { id: "", label: "All", count: deliveries.length },
              { id: "success", label: "Success", count: successCount },
              { id: "failed", label: "Failed", count: failedCount },
              { id: "retrying", label: "Retrying", count: retryingCount },
            ].map((tab) => {
              const isSelected = statusFilter === tab.id;
              return (
                <Button
                  key={tab.id || "all"}
                  type="button"
                  variant={isSelected ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onStatusFilterChange(tab.id)}
                  className="h-7 gap-1.5 px-3 text-xs"
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isSelected
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-secondary2 text-muted-foreground"
                    }`}
                  >
                    {tab.count}
                  </span>
                </Button>
              );
            })}
          </div>
        }
      />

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
                  className="hover:bg-secondary2/30 transition-colors group cursor-pointer"
                  onClick={() => onInspectDelivery(d)}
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
                    <span className="font-semibold text-foreground">
                      {d.attempts}
                    </span>
                  </TableCell>
                  <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatDeliveryDate(d.created_at)}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectDelivery(d);
                      }}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Diagnose Delivery"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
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
