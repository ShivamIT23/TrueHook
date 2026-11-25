"use client";

import { Calendar, Check, Copy, Pencil, Trash } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import type { Application } from "@/types";
import { formatCreatedDate } from "../constant";

interface ApplicationDetailsCardProps {
  application: Application;
  onEdit: () => void;
  onDelete: () => void;
}

export function ApplicationDetailsCard({
  application,
  onEdit,
  onDelete,
}: ApplicationDetailsCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="hover:shadow-none border border-border bg-secondary2/40 p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 w-full">
          {application.logo_url ? (
            <img
              src={application.logo_url}
              alt={application.name}
              className="h-9 w-9 rounded-none border border-border object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-none bg-foreground text-sm font-bold text-background shadow-xs shrink-0">
              {application.name[0]?.toUpperCase()}
            </div>
          )}
          <div className="w-full">
            <div className="flex items-center gap-2">
              <SubHeading
                weight="semibold"
                as="h2"
                size="md"
                variant="foreground"
              >
                {application.name}
              </SubHeading>
              <span className="rounded-none border border-border bg-secondary2 px-2 py-0.5 text-[10px] font-semibold text-foreground">
                Active
              </span>
            </div>
            <SubPara size="xs" className="mt-1">
              {application.description}
            </SubPara>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onEdit}
              className="p-1.5 rounded-none text-muted-foreground hover:text-foreground hover:bg-secondary2 transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
              title="Edit application"
              aria-label="Edit application"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="p-1.5 rounded-none text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
              title="Delete application"
              aria-label="Delete application"
            >
              <Trash size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Data Attributes Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground ml-0.5">
            Application ID
          </span>
          <div className="flex items-center gap-1.5">
            <code className="rounded-none bg-canvas px-2 py-1 font-mono text-xs text-foreground border border-border truncate max-w-55">
              {application.id}
            </code>
            <button
              type="button"
              onClick={() => handleCopyId(application.id)}
              className="rounded-none border border-border bg-canvas p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
              title="Copy Application ID"
              aria-label="Copy Application ID"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1 sm:mx-auto">
          <span className="text-[11px] font-medium text-muted-foreground ml-0.5">
            Created At
          </span>
          <div className="flex items-center gap-1 text-xs text-foreground">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{formatCreatedDate(application.created_at)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
