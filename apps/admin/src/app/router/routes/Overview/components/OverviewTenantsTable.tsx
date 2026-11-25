import { Check, Copy, Search, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import type { TenantUser } from "@/lib/types";
import { OVERVIEW_CONSTANTS, formatTenantDate } from "../constant";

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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.id.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Registered Tenant Workspaces
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filteredUsers.length} of {users.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Direct database directory of all customer developer accounts.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={OVERVIEW_CONSTANTS.SEARCH_PLACEHOLDER}
            className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Tenant
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Account UUID
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Joined Date
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground text-right">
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
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs">
                        {user.name ? user.name[0].toUpperCase() : "U"}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-xs text-foreground">
                          {user.name}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(user.id)}
                      className="group flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-all duration-150 hover:text-foreground hover:scale-105 active:scale-[0.98] cursor-pointer"
                    >
                      <span className="truncate max-w-[150px] sm:max-w-none">
                        {user.id}
                      </span>
                      {copiedId === user.id ? (
                        <Check className="h-3 w-3 text-primary shrink-0" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                      )}
                    </button>
                  </TableCell>

                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {formatTenantDate(user.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Badge
                      variant="outline"
                      className="border-primary/40 bg-primary/10 text-primary text-[10px] font-mono uppercase"
                    >
                      Active
                    </Badge>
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
