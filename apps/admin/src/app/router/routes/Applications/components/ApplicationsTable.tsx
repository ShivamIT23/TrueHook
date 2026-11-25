import { Check, Copy, ExternalLink, Layers, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminApp } from "@/app/providers/AdminAppContext";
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
import type { AdminApplication } from "@/lib/types";
import { APPLICATIONS_CONSTANTS, formatApplicationDate } from "../constant";

interface ApplicationsTableProps {
  applications: AdminApplication[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function ApplicationsTable({
  applications,
  searchQuery,
  onSearchChange,
}: ApplicationsTableProps) {
  const navigate = useNavigate();
  const { setSelectedAppId } = useAdminApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInspectDashboard = (appId: string) => {
    setSelectedAppId(appId);
    navigate("/dashboard");
  };

  const filtered = applications.filter((app) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      app.name.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.user_email.toLowerCase().includes(q) ||
      app.id.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              All Customer Applications
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filtered.length} of {applications.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Click &ldquo;Inspect Dashboard&rdquo; on any application to view its mission control dashboard.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={APPLICATIONS_CONSTANTS.SEARCH_PLACEHOLDER}
            className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Owner User
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application ID
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Endpoints / Events
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Created
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Layers className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {APPLICATIONS_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {APPLICATIONS_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((app) => (
                <TableRow
                  key={app.id}
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs text-foreground">
                        {app.name}
                      </span>
                      {app.description && (
                        <span className="text-[11px] text-muted-foreground truncate max-w-[220px]">
                          {app.description}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-foreground">
                        {app.user_name || "Owner"}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {app.user_email}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(app.id)}
                      className="group flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-all duration-150 hover:text-foreground hover:scale-105 active:scale-[0.98] cursor-pointer"
                    >
                      <span className="truncate max-w-[130px] sm:max-w-none">
                        {app.id}
                      </span>
                      {copiedId === app.id ? (
                        <Check className="h-3 w-3 text-primary shrink-0" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                      )}
                    </button>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/10 text-primary font-mono text-[10px]"
                      >
                        {app.endpoints_count} ep
                      </Badge>
                      <Badge
                        variant="outline"
                        className="border-border bg-secondary2/40 text-muted-foreground font-mono text-[10px]"
                      >
                        {app.events_count} ev
                      </Badge>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {formatApplicationDate(app.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleInspectDashboard(app.id)}
                      className="h-7 gap-1 px-2.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                    >
                      <span>Inspect Dashboard</span>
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
