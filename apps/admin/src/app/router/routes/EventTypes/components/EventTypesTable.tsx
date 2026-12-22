import { Check, Copy, Tag } from "lucide-react";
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
import type { AdminEventType } from "@/lib/types";
import { EVENT_TYPES_CONSTANTS, formatEventTypeDate } from "../constant";

interface EventTypesTableProps {
  eventTypes: AdminEventType[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function EventTypesTable({
  eventTypes,
  searchQuery,
  onSearchChange,
}: EventTypesTableProps) {
  const { applications, users } = useAdminApp();
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedName(text);
    setTimeout(() => setCopiedName(null), 2000);
  };

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId)
    : undefined;

  const filtered = eventTypes.filter((et) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      et.name.toLowerCase().includes(q) ||
      et.description.toLowerCase().includes(q) ||
      et.application_name.toLowerCase().includes(q);
    const matchesApp = !selectedAppId || et.application_id === selectedAppId;
    const ownerApp = selectedUserId
      ? applications.find((a) => a.id === et.application_id)
      : undefined;
    const matchesUser =
      !selectedUserId ||
      (ownerApp
        ? ownerApp.user_id === selectedUserId ||
          (selectedUser ? ownerApp.user_email === selectedUser.email : false)
        : false);

    return matchesSearch && matchesApp && matchesUser;
  });

  return (
    <div className="border border-border bg-canvas shadow-xs">
      <TableSearchBar
        placeholder={EVENT_TYPES_CONSTANTS.SEARCH_PLACEHOLDER}
        value={searchQuery}
        onChange={onSearchChange}
        filteredCount={filtered.length}
        totalCount={eventTypes.length}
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
                Identifier
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Application
              </TableHead>
              <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
                Description
              </TableHead>
              <TableHead className="hidden py-3 px-4 text-right font-semibold text-muted-foreground sm:table-cell">
                Created
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Tag className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {EVENT_TYPES_CONSTANTS.EMPTY_TITLE}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {EVENT_TYPES_CONSTANTS.EMPTY_DESC}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((et) => (
                <TableRow
                  key={et.id}
                  className="hover:bg-secondary2/30 transition-colors group"
                >
                  <TableCell className="py-3 px-4 font-mono font-medium text-foreground">
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="font-semibold">{et.name}</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(et.name)}
                        className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        title="Copy identifier"
                      >
                        {copiedName === et.name ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <span className="font-medium text-foreground">
                      {et.application_name}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 px-4 text-muted-foreground max-w-sm truncate">
                    {et.description || (
                      <span className="italic text-muted-foreground/60">
                        No description provided
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="hidden py-3 px-4 text-right text-muted-foreground sm:table-cell whitespace-nowrap">
                    {formatEventTypeDate(et.created_at)}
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
