import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Radio,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminDeliveryAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { XButton } from "@/components/ui/x-button";
import type { AdminDelivery, AdminDeliveryDetail } from "@/lib/types";
import { formatDeliveryDate } from "../constant";

interface DeliveryDetailModalProps {
  delivery: AdminDelivery | null;
  onClose: () => void;
}

export function DeliveryDetailModal({
  delivery,
  onClose,
}: DeliveryDetailModalProps) {
  const [detail, setDetail] = useState<AdminDeliveryDetail | null>(null);

  useEffect(() => {
    if (!delivery) return;
    getAdminDeliveryAction(delivery.id).then((res) => {
      if (res.detail) {
        setDetail(res.detail);
      }
    });
  }, [delivery]);

  if (!delivery) return null;

  const payloadString = detail?.event_payload
    ? typeof detail.event_payload === "string"
      ? detail.event_payload
      : JSON.stringify(detail.event_payload, null, 2)
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl rounded-xl border border-border bg-canvas p-6 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header with Standardized XButton */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Delivery Diagnostic Inspector
              </h3>
              <p className="text-xs text-muted-foreground truncate max-w-[400px]">
                Target: {delivery.endpoint_url}
              </p>
            </div>
          </div>
          <XButton onClick={onClose} />
        </div>

        {/* Content Viewport */}
        <div className="overflow-y-auto py-4 space-y-4 flex-1 custom-scrollbar">
          {/* Status Banner */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                Status:
              </span>
              <Badge
                variant="outline"
                className={
                  delivery.status === "success"
                    ? "border-primary/40 bg-primary/10 text-primary text-[11px] font-mono uppercase"
                    : "border-destructive/40 bg-destructive/10 text-destructive text-[11px] font-mono uppercase"
                }
              >
                {delivery.status}
              </Badge>
            </div>
            <div className="text-xs font-mono text-muted-foreground">
              Total Attempts: {delivery.attempts}
            </div>
          </div>

          {/* Delivery Attempt History */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">
              HTTP Attempt Timeline
            </h4>
            {detail && detail.attempts && detail.attempts.length > 0 ? (
              <div className="space-y-3">
                {detail.attempts.map((att) => (
                  <div
                    key={att.id}
                    className="p-3.5 rounded-lg border border-border bg-background space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          Attempt #{att.attempt_number}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            att.response_status >= 200 &&
                            att.response_status < 300
                              ? "border-primary/40 bg-primary/10 text-primary font-mono text-[10px]"
                              : "border-destructive/40 bg-destructive/10 text-destructive font-mono text-[10px]"
                          }
                        >
                          HTTP {att.response_status || "ERR"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                        <span>{att.duration_ms}ms</span>
                        <span>•</span>
                        <span>{formatDeliveryDate(att.created_at)}</span>
                      </div>
                    </div>

                    {att.error_message && (
                      <div className="rounded p-2 bg-destructive/10 text-destructive text-[11px] font-mono">
                        {att.error_message}
                      </div>
                    )}

                    {att.response_body && (
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground block mb-1">
                          Response Body:
                        </span>
                        <pre className="rounded bg-canvas p-2 font-mono text-[11px] text-foreground border border-border max-h-32 overflow-x-auto custom-scrollbar">
                          {att.response_body}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-muted-foreground border border-dashed border-border rounded-lg">
                No attempt records found for this delivery
              </div>
            )}
          </div>

          {/* Original Event Payload */}
          {payloadString && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-1.5">
                Emitted Event Payload
              </h4>
              <pre className="rounded-lg bg-background p-3 font-mono text-[11px] text-foreground border border-border overflow-x-auto max-h-40 custom-scrollbar">
                {payloadString}
              </pre>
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
