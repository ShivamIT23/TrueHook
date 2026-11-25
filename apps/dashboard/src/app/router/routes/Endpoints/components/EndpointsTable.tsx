"use client";

import { Check, Copy, Eye, EyeOff, Globe, Key, Layers, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import type { Endpoint } from "@/types";
import { formatEndpointDate, maskSigningSecret } from "../constant";

interface EndpointsTableProps {
  endpoints: Endpoint[];
  onEdit: (ep: Endpoint) => void;
  onDelete: (ep: Endpoint) => void;
}

export function EndpointsTable({
  endpoints,
  onEdit,
  onDelete,
}: EndpointsTableProps) {
  const [copiedUrlId, setCopiedUrlId] = useState<string | null>(null);
  const [copiedSecretId, setCopiedSecretId] = useState<string | null>(null);
  const [revealedSecrets, setRevealedSecrets] = useState<
    Record<string, boolean>
  >({});

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrlId(id);
    setTimeout(() => setCopiedUrlId(null), 2000);
  };

  const handleCopySecret = (secret: string, id: string) => {
    navigator.clipboard.writeText(secret);
    setCopiedSecretId(id);
    setTimeout(() => setCopiedSecretId(null), 2000);
  };

  const toggleRevealSecret = (id: string) => {
    setRevealedSecrets((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader className="bg-secondary2/40 text-muted-foreground">
          <TableRow className="border-b border-border hover:bg-transparent">
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Destination URL
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Signing Secret
            </TableHead>
            <TableHead className="hidden py-3 px-4 font-semibold text-muted-foreground md:table-cell">
              Subscriptions
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Status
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
          {endpoints.map((ep) => {
            const isSecretRevealed = Boolean(revealedSecrets[ep.id]);
            const isCopiedUrl = copiedUrlId === ep.id;
            const isCopiedSecret = copiedSecretId === ep.id;
            const eventTypeCount = ep.event_types?.length || 0;

            return (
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
                      onClick={() => handleCopyUrl(ep.url, ep.id)}
                      className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                      title="Copy URL"
                    >
                      {isCopiedUrl ? (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 font-mono text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Key className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate max-w-[120px] text-[11px]">
                      {isSecretRevealed
                        ? ep.secret_encrypted || "whsec_••••••••••••"
                        : maskSigningSecret(ep.secret_encrypted)}
                    </span>
                    {ep.secret_encrypted && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleRevealSecret(ep.id)}
                          className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          title={
                            isSecretRevealed ? "Hide Secret" : "Reveal Secret"
                          }
                        >
                          {isSecretRevealed ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopySecret(ep.secret_encrypted!, ep.id)
                          }
                          className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          title="Copy Secret"
                        >
                          {isCopiedSecret ? (
                            <Check className="h-3 w-3 text-primary" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </TableCell>

                <TableCell className="hidden py-3 px-4 md:table-cell">
                  {eventTypeCount === 0 ? (
                    <span className="text-muted-foreground text-xs italic">
                      All event types
                    </span>
                  ) : (
                    <HoverCard>
                      <HoverCardTrigger asChild>
                        <span className="inline-flex items-center gap-1 cursor-pointer rounded-none border border-border bg-secondary2/50 px-2 py-0.5 font-mono text-[11px] text-foreground hover:bg-secondary2">
                          <Layers className="h-3 w-3 text-primary" />
                          <span>
                            {eventTypeCount}{" "}
                            {eventTypeCount === 1 ? "type" : "types"}
                          </span>
                        </span>
                      </HoverCardTrigger>
                      <HoverCardContent className="w-64 p-3 bg-canvas border-border shadow-md">
                        <div className="text-xs font-semibold text-foreground mb-2">
                          Subscribed Event Types:
                        </div>
                        <div className="space-y-1">
                          {ep.event_types?.map((et, idx) => (
                            <div
                              key={idx}
                              className="font-mono text-[11px] text-muted-foreground truncate"
                            >
                              • {et.name}
                            </div>
                          ))}
                        </div>
                      </HoverCardContent>
                    </HoverCard>
                  )}
                </TableCell>

                <TableCell className="py-3 px-4">
                  {ep.enabled ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary2 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                      Paused
                    </span>
                  )}
                </TableCell>

                <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                  {formatEndpointDate(ep.created_at)}
                </TableCell>

                <TableCell className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onEdit(ep)}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Edit Endpoint"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onDelete(ep)}
                      className="h-7 w-7 text-muted-foreground hover:text-destructive cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Delete Endpoint"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
