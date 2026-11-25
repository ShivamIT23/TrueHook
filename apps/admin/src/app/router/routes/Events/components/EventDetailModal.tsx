import { Check, Copy, ExternalLink, Globe, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminEventAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { XButton } from "@/components/ui/x-button";
import type { AdminEvent, AdminEventDetail } from "@/lib/types";
import { formatEventDate } from "../constant";

interface EventDetailModalProps {
  event: AdminEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const [detail, setDetail] = useState<AdminEventDetail | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!event) return;
    getAdminEventAction(event.id).then((res) => {
      if (res.detail) {
        setDetail(res.detail);
      }
    });
  }, [event]);

  if (!event) return null;

  const payloadString =
    typeof event.payload === "string"
      ? event.payload
      : JSON.stringify(event.payload, null, 2);

  const copyPayload = () => {
    navigator.clipboard.writeText(payloadString);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const copyId = () => {
    navigator.clipboard.writeText(event.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl rounded-xl border border-border bg-canvas p-6 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header with Standardized XButton */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Send className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Event Telemetry Details
              </h3>
              <p className="text-xs text-muted-foreground">
                Emitted by {event.application_name} ({event.user_email})
              </p>
            </div>
          </div>
          <XButton onClick={onClose} />
        </div>

        {/* Content Viewport */}
        <div className="overflow-y-auto py-4 space-y-4 flex-1 custom-scrollbar">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-background p-3 rounded-lg border border-border">
            <div>
              <span className="text-muted-foreground block text-[11px]">Event ID</span>
              <button
                type="button"
                onClick={copyId}
                className="font-mono text-foreground hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span className="truncate max-w-[180px]">{event.id}</span>
                {copiedId ? (
                  <Check className="h-3 w-3 text-primary shrink-0" />
                ) : (
                  <Copy className="h-3 w-3 opacity-60 shrink-0" />
                )}
              </button>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Event Type</span>
              <span className="font-mono font-medium text-primary">
                {event.event_type_name}
              </span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Dispatched At</span>
              <span className="font-mono text-foreground">
                {formatEventDate(event.created_at)}
              </span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Fanout Deliveries</span>
              <span className="font-mono text-foreground">
                {event.deliveries_count} endpoints targeted
              </span>
            </div>
          </div>

          {/* JSON Payload Viewer */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Event Payload (JSON)
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={copyPayload}
                className="h-6 gap-1 px-2 text-[11px] cursor-pointer"
              >
                {copiedPayload ? (
                  <>
                    <Check className="h-3 w-3 text-primary" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy JSON</span>
                  </>
                )}
              </Button>
            </div>
            <pre className="rounded-lg bg-background p-3 font-mono text-[11px] text-foreground border border-border overflow-x-auto max-h-56 custom-scrollbar">
              {payloadString}
            </pre>
          </div>

          {/* Fanout Deliveries List */}
          {detail && detail.deliveries && detail.deliveries.length > 0 && (
            <div>
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider block mb-2">
                Fanout Deliveries ({detail.deliveries.length})
              </span>
              <div className="space-y-1.5">
                {detail.deliveries.map((deliv) => (
                  <div
                    key={deliv.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-background text-xs"
                  >
                    <div className="flex items-center gap-2 truncate max-w-[320px]">
                      <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="font-mono text-[11px] text-foreground truncate">
                        {deliv.endpoint_url}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {deliv.attempts} attempt(s)
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          deliv.status === "success"
                            ? "border-primary/40 bg-primary/10 text-primary text-[10px] uppercase font-mono"
                            : "border-destructive/40 bg-destructive/10 text-destructive text-[10px] uppercase font-mono"
                        }
                      >
                        {deliv.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-border flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 px-4 text-xs font-medium cursor-pointer"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
