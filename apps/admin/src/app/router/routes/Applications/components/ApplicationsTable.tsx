import { Check, Copy, ExternalLink, Layers } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const { users } = useAdminApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filtered = applications.filter((app) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      app.name.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.user_email.toLowerCase().includes(q) ||
      app.id.toLowerCase().includes(q);
    const matchesApp = !selectedAppId || app.id === selectedAppId;
    const matchesUser =
      !selectedUserId ||
      app.user_id === selectedUserId ||
      (selectedUser ? app.user_email === selectedUser.email : false);

    return matchesSearch && matchesApp && matchesUser;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={APPLICATIONS_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filtered.length}
        totalCount={applications.length}
        countLabel="applications"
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
                Application
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Owner User
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application ID
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Endpoints / Events
              </TableHead>
              <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground sm:table-cell">
                Created
              </TableHead>
              <TableHead className="py-3 px-4 text-right font-semibold text-muted-foreground">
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
                  className="hover:bg-secondary2/30 transition-colors group"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-foreground">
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
                      <span className="font-medium text-foreground">
                        {app.user_name || "Owner"}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {app.user_email}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate max-w-[130px] sm:max-w-none text-[11px]">
                        {app.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(app.id)}
                        className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        title="Copy Application ID"
                      >
                        {copiedId === app.id ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                        {app.endpoints_count} ep
                      </span>
                      <span className="inline-flex items-center rounded-full bg-secondary2 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                        {app.events_count} ev
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatApplicationDate(app.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate("/dashboard")}
                      className="h-7 gap-1 px-2.5 text-xs font-medium cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                    >
                      <span>View Fleet</span>
                      <ExternalLink className="h-3 w-3" />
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
