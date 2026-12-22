import { Check, Copy, Users } from "lucide-react";
import { useState } from "react";
import { useAdminApp } from "@/app/providers/AdminAppContext";
import { TableAppUserFilters } from "@/components/common/TableAppUserFilters";
import { TableSearchBar } from "@/components/common/TableSearchBar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TenantUser } from "@/lib/types";
import { formatTenantDate, OVERVIEW_CONSTANTS } from "../constant";

interface OverviewTenantsTableProps {
  users: TenantUser[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function OverviewTenantsTable({
  users,
  searchQuery,
  onSearchChange,
}: OverviewTenantsTableProps) {
  const { applications } = useAdminApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectedApp = selectedAppId
    ? applications.find((a) => a.id === selectedAppId)
    : undefined;

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.id.toLowerCase().includes(q);
    const matchesUser = !selectedUserId || user.id === selectedUserId;
    const matchesApp =
      !selectedApp ||
      user.id === selectedApp.user_id ||
      user.email === selectedApp.user_email;

    return matchesSearch && matchesUser && matchesApp;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={OVERVIEW_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filteredUsers.length}
        totalCount={users.length}
        countLabel="tenants"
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
                Tenant
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Account UUID
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Joined Date
              </TableHead>
              <TableHead className="py-3 px-4 text-right font-semibold text-muted-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Users className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {OVERVIEW_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {OVERVIEW_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  className="hover:bg-secondary2/30 transition-colors group"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs">
                        {user.name ? user.name[0].toUpperCase() : "U"}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                          {user.name}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate max-w-[150px] sm:max-w-none text-[11px]">
                        {user.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(user.id)}
                        className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        title="Copy Account UUID"
                      >
                        {copiedId === user.id ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-muted-foreground whitespace-nowrap">
                    {formatTenantDate(user.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                      Active
                    </span>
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
