import { Check, Copy, Globe, Webhook } from "lucide-react";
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
import type { AdminEndpoint } from "@/lib/types";
import { ENDPOINTS_CONSTANTS, formatEndpointDate } from "../constant";

interface EndpointsTableProps {
  endpoints: AdminEndpoint[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function EndpointsTable({
  endpoints,
  searchQuery,
  onSearchChange,
}: EndpointsTableProps) {
  const { users } = useAdminApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filtered = endpoints.filter((ep) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      ep.url.toLowerCase().includes(q) ||
      ep.application_name.toLowerCase().includes(q) ||
      ep.user_email.toLowerCase().includes(q) ||
      ep.id.toLowerCase().includes(q);
    const matchesApp = !selectedAppId || ep.application_id === selectedAppId;
    const matchesUser =
      !selectedUserId ||
      (selectedUser ? ep.user_email === selectedUser.email : false);

    return matchesSearch && matchesApp && matchesUser;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={ENDPOINTS_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filtered.length}
        totalCount={endpoints.length}
        countLabel="registered"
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
                Destination URL
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application & Owner
              </TableHead>
              <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground md:table-cell">
                Subscribed Event Types
              </TableHead>
              <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground sm:table-cell">
                Created
              </TableHead>
              <TableHead className="py-3 px-4 text-right font-semibold text-muted-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Webhook className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {ENDPOINTS_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ENDPOINTS_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((ep) => (
                <TableRow
                  key={ep.id}
                  className="hover:bg-secondary2/30 transition-colors group"
                >
                  <TableCell className="py-3 px-4 font-mono font-medium text-foreground max-w-xs truncate">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate" title={ep.url}>
                        {ep.url}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(ep.url)}
                        className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        title="Copy URL"
                      >
                        {copiedId === ep.url ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-foreground">
                        {ep.application_name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {ep.user_email}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="hidden py-3 px-4 md:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-[220px]">
                      {ep.subscribed_event_types &&
                      ep.subscribed_event_types.length > 0 ? (
                        ep.subscribed_event_types.map((t) => (
                          <span
                            key={t}
                            className="rounded-none border border-border bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground"
                          >
                            {t}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-muted-foreground italic">
                          All events (wildcard)
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="hidden py-3 px-4 font-mono text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatEndpointDate(ep.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <span
                      className={
                        ep.enabled
                          ? "inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary"
                          : "inline-flex items-center rounded-full bg-secondary2 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border"
                      }
                    >
                      {ep.enabled ? "Active" : "Disabled"}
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
