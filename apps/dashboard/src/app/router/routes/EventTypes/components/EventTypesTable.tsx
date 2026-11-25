"use client";

import { Check, Copy, Pencil, Tag, Trash2 } from "lucide-react";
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
import type { EventType } from "@/types";
import { formatEventTypeDate } from "../constant";

interface EventTypesTableProps {
  eventTypes: EventType[];
  onEdit: (et: EventType) => void;
  onDelete: (et: EventType) => void;
}

export function EventTypesTable({
  eventTypes,
  onEdit,
  onDelete,
}: EventTypesTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyName = (name: string, id: string) => {
    navigator.clipboard.writeText(name);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader className="bg-secondary2/40 text-muted-foreground">
          <TableRow className="border-b border-border hover:bg-transparent">
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Identifier
            </TableHead>
            <TableHead className="py-3 px-4 font-semibold text-muted-foreground">
              Description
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
          {eventTypes.map((et) => {
            const isCopied = copiedId === et.id;
            return (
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
                      onClick={() => handleCopyName(et.name, et.id)}
                      className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                      title="Copy identifier"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </TableCell>

                <TableCell className="py-3 px-4 text-muted-foreground max-w-sm truncate">
                  {et.description || (
                    <span className="italic text-muted-foreground/60">
                      No description provided
                    </span>
                  )}
                </TableCell>

                <TableCell className="hidden py-3 px-4 text-muted-foreground sm:table-cell whitespace-nowrap">
                  {formatEventTypeDate(et.created_at)}
                </TableCell>

                <TableCell className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onEdit(et)}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Edit Event Type"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onDelete(et)}
                      className="h-7 w-7 text-muted-foreground hover:text-destructive cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
                      title="Delete Event Type"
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
