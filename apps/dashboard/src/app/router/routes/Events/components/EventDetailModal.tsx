"use client";

import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Layers,
  Send,
  X,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { useEventDetailQuery } from "../hooks/useEvents";
import type { EventItem } from "@/types";

interface EventDetailModalProps {
  isOpen: boolean;
  applicationId: string;
  event: EventItem | null;
  onClose: () => void;
}

export function EventDetailModal({
  isOpen,
  applicationId,
  event,
  onClose,
}: EventDetailModalProps) {
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const eventId = event?.id || "";
  const { data: detailData, isLoading } = useEventDetailQuery(
    applicationId,
    eventId,
  );

  if (!isOpen || !event) return null;

  const currentEvent = detailData || event;
  const deliveries = detailData?.deliveries || [];

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(
      JSON.stringify(currentEvent.payload, null, 2),
    );
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(currentEvent.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return "Recently";
      return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog backdrop"
        className="fixed inset-0 bg-foreground/50 backdrop-blur-xs transition-opacity cursor-default border-0 p-0 m-0"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-none border border-border bg-canvas p-6 shadow-xl animate-in fade-in zoom-in-95 ">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-border bg-secondary2 px-2.5 py-0.5 text-xs font-semibold text-foreground">
                {currentEvent.event_type_name || "event"}
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                {formatDate(currentEvent.created_at)}
              </span>
            </div>
            <SubHeading as="h2" size="lg" variant="foreground" className="mt-2 flex items-center gap-2">
              Event Details
            </SubHeading>
          </div>
          <XButton
            width={32}
            height={32}
            onClick={onClose}
            borderStyle="none"
            aria-label="Close dialog"
            title="Close"
          >
            <X className="h-5 w-5" />
          </XButton>
        </div>

        {/* Metadata Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="border border-border bg-secondary2/30 p-3.5 shadow-xs">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Event Identifier
            </span>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-foreground truncate select-all">
                {currentEvent.id}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopyId}
                className="h-6 px-1.5 text-xs"
              >
                {copiedId ? (
                  <Check className="h-3 w-3 text-primary" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </Button>
            </div>
          </Card>

          <Card className="border border-border bg-secondary2/30 p-3.5 shadow-xs">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Fanout Deliveries
            </span>
            <div className="mt-1 flex items-center gap-2">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground">
                {deliveries.length > 0
                  ? deliveries.length
                  : (currentEvent.deliveries_count ?? 0)}{" "}
                endpoints dispatched
              </span>
            </div>
          </Card>
        </div>

        {/* Payload Section */}
        <div className="mt-6 border-t border-border pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Event Payload (JSON)
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyPayload}
              className="h-7 gap-1.5 text-xs bg-canvas text-muted-foreground hover:text-foreground"
            >
              {copiedPayload ? (
                <>
                  <Check className="h-3 w-3 text-primary" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy Payload</span>
                </>
              )}
            </Button>
          </div>
          <pre className="max-h-64 overflow-auto rounded-none border border-border bg-secondary2/25 p-4 font-mono text-xs text-foreground select-all leading-relaxed">
            {JSON.stringify(currentEvent.payload, null, 2)}
          </pre>
        </div>

        {/* Deliveries Fanout Section */}
        <div className="mt-6 border-t border-border pt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-muted-foreground" />
              Fanout Delivery Targets ({deliveries.length})
            </h3>
            <Link
              to="/deliveries"
              className="text-xs text-foreground hover:text-primary hover:underline flex items-center gap-1"
            >
              <span>View in Deliveries</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-none border border-border bg-secondary2/15 p-6 text-center">
              <SubPara size="xs">
                Loading fanout deliveries telemetry...
              </SubPara>
            </div>
          ) : deliveries.length === 0 ? (
            <div className="rounded-none border border-dashed border-border p-6 text-center">
              <SubPara size="xs">
                No endpoint deliveries recorded for this event. Either no
                endpoints were registered and enabled for this event type, or
                processing is underway.
              </SubPara>
            </div>
          ) : (
            <div className="space-y-2.5">
              {deliveries.map((del) => {
                const isSuccess = del.status === "success";
                const isPending =
                  del.status === "pending" || del.status === "retrying";
                const isCopied = copiedUrl === del.endpoint_url;

                return (
                  <div
                    key={del.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-none border border-border bg-canvas p-3.5 shadow-2xs hover:bg-secondary2/20 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-foreground truncate select-all">
                            {del.endpoint_url}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleCopyUrl(del.endpoint_url)}
                            className="h-5 w-5 p-0 text-muted-foreground"
                            title="Copy Endpoint URL"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-primary" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          ID: {del.id}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <span className="text-xs text-muted-foreground">
                        {del.attempts} {del.attempts === 1 ? "attempt" : "attempts"}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider border ${
                          isSuccess
                            ? "bg-secondary2 text-foreground border-border"
                            : isPending
                              ? "bg-secondary2 text-muted-foreground border-border"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                        }`}
                      >
                        {isSuccess ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : isPending ? (
                          <Clock className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        <span>{del.status}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="text-xs bg-canvas"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
