import { Check, Copy, Globe, Search, Webhook } from "lucide-react";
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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = endpoints.filter((ep) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      ep.url.toLowerCase().includes(q) ||
      ep.application_name.toLowerCase().includes(q) ||
      ep.user_email.toLowerCase().includes(q) ||
      ep.id.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-xl border-border bg-canvas shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Endpoints Registry
            </h2>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary font-mono text-[11px]"
            >
              {filtered.length} of {endpoints.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            All configured webhook endpoints across tenant applications.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={ENDPOINTS_CONSTANTS.SEARCH_PLACEHOLDER}
            className="h-9 w-full bg-background pl-9 pr-4 text-xs placeholder:text-muted-foreground border-border focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-secondary2/40">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Destination URL
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Application & Owner
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Subscribed Event Types
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground">
                Created
              </TableHead>
              <TableHead className="py-3 px-4 text-xs font-semibold text-muted-foreground text-right">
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
                  className="transition-colors hover:bg-secondary2/30"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(ep.url)}
                        className="group flex items-center gap-1.5 font-mono text-xs text-foreground transition-all duration-150 hover:text-primary hover:scale-105 active:scale-[0.98] cursor-pointer text-left"
                      >
                        <span className="truncate max-w-[260px] sm:max-w-[340px]">
                          {ep.url}
                        </span>
                        {copiedId === ep.url ? (
                          <Check className="h-3 w-3 text-primary shrink-0" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                        )}
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-foreground">
                        {ep.application_name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {ep.user_email}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-[220px]">
                      {ep.subscribed_event_types &&
                      ep.subscribed_event_types.length > 0 ? (
                        ep.subscribed_event_types.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-secondary2 px-1.5 py-0.5 text-[10px] font-mono text-foreground"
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

                  <TableCell className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {formatEndpointDate(ep.created_at)}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Badge
                      variant="outline"
                      className={
                        ep.enabled
                          ? "border-primary/40 bg-primary/10 text-primary text-[10px] font-mono uppercase"
                          : "border-border bg-secondary2/40 text-muted-foreground text-[10px] font-mono uppercase"
                      }
                    >
                      {ep.enabled ? "Active" : "Disabled"}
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
