"use client";

import { AlertCircle, Globe, Key, Loader2, Save, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EventTypeMultiSelect } from "./EventTypeMultiSelect";
import type { EventType } from "@/types";
import { useUpdateEndpointMutation } from "../hooks/useEndpoints";
import type { Endpoint, UpdateEndpointState } from "@/types";

interface EditEndpointModalProps {
  isOpen: boolean;
  endpoint: Endpoint | null;
  applicationId: string;
  eventTypes?: EventType[];
  onClose: () => void;
  onSuccess?: (endpoint: Endpoint) => void;
}

export function EditEndpointModal({
  isOpen,
  endpoint,
  applicationId,
  eventTypes = [],
  onClose,
  onSuccess,
}: EditEndpointModalProps) {
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [selectedEventTypeIds, setSelectedEventTypeIds] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<UpdateEndpointState["errors"]>(
    {},
  );

  const mutation = useUpdateEndpointMutation(applicationId);

  useEffect(() => {
    if (endpoint) {
      setUrl(endpoint.url || "");
      setSecret(endpoint.secret_encrypted || "");
      setEnabled(endpoint.enabled ?? true);
      setSelectedEventTypeIds(endpoint.event_type_ids || []);
      setFieldErrors({});
    }
  }, [endpoint]);

  if (!isOpen || !endpoint) return null;

  const handleClose = () => {
    if (!mutation.isPending) {
      setFieldErrors({});
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    try {
      const updated = await mutation.mutateAsync({
        endpointId: endpoint.id,
        url: url.trim(),
        secret: secret.trim() ? secret.trim() : undefined,
        enabled,
        event_type_ids: selectedEventTypeIds,
      });
      if (updated && onSuccess) {
        onSuccess(updated);
      }
      handleClose();
    } catch (err: unknown) {
      const errorObj = err as UpdateEndpointState;
      if (errorObj?.errors) {
        setFieldErrors(errorObj.errors);
      } else {
        setFieldErrors({
          _form: [(err as Error)?.message || "Failed to update endpoint."],
        });
      }
    }
  };

  const formErrorMessage =
    fieldErrors?._form?.[0] ||
    (mutation.isError && (mutation.error as Error)?.message);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed backdrop */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog backdrop"
        className="fixed inset-0 bg-foreground/50 backdrop-blur-xs transition-opacity cursor-default border-0 p-0 m-0"
        onClick={handleClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 w-full max-w-lg rounded-none border border-border bg-canvas p-6 shadow-xl animate-in fade-in zoom-in-95 ">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <SubHeading as="h2" size="lg" variant="foreground">
              Edit Webhook Endpoint
            </SubHeading>
            <SubPara size="xs" className="mt-1">
              Modify destination URL, secret, or active delivery status.
            </SubPara>
          </div>
          <XButton
            width={32}
            height={32}
            onClick={handleClose}
            disabled={mutation.isPending}
            borderStyle="none"
            aria-label="Close modal"
            title="Close"
          >
            <X className="h-5 w-5" />
          </XButton>
        </div>

        {/* Global Error Banner */}
        {formErrorMessage && (
          <div className="mt-4 flex items-center gap-2.5 rounded-none border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <SubPara size="xs" variant="destructive">{formErrorMessage}</SubPara>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Destination URL */}
          <div className="space-y-1.5">
            <Label
              htmlFor="edit-endpoint-url"
              className="text-xs font-semibold text-foreground"
            >
              Endpoint URL
            </Label>
            <div className="relative">
              <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="edit-endpoint-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={mutation.isPending}
                required
                className={`pl-9 font-mono text-xs ${
                  fieldErrors?.url
                    ? "border-destructive focus-visible:ring-destructive"
                    : "border-input"
                }`}
              />
            </div>
            {fieldErrors?.url && (
              <SubPara size="xs" variant="destructive" className="text-[11px] font-medium">
                {fieldErrors.url[0]}
              </SubPara>
            )}
          </div>

          {/* Webhook Secret */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="edit-endpoint-secret"
                className="text-xs font-semibold text-foreground"
              >
                Signing Secret
              </Label>
              <span className="text-[11px] text-muted-foreground">
                Preserved if unchanged
              </span>
            </div>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="edit-endpoint-secret"
                type="text"
                placeholder="whsec_..."
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                disabled={mutation.isPending}
                className={`pl-9 font-mono text-xs ${
                  fieldErrors?.secret
                    ? "border-destructive focus-visible:ring-destructive"
                    : "border-input"
                }`}
              />
            </div>
            {fieldErrors?.secret && (
              <SubPara size="xs" variant="destructive" className="text-[11px] font-medium">
                {fieldErrors.secret[0]}
              </SubPara>
            )}
          </div>

          {/* Subscribed Event Types Multi-Select */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-foreground">
                Subscribed Event Types
              </Label>
              <span className="text-[11px] text-muted-foreground">
                {selectedEventTypeIds.length === 0
                  ? "No events will be sent"
                  : `${selectedEventTypeIds.length} selected`}
              </span>
            </div>
            <EventTypeMultiSelect
              applicationId={applicationId}
              eventTypes={eventTypes}
              selectedIds={selectedEventTypeIds}
              onChange={setSelectedEventTypeIds}
              disabled={mutation.isPending}
            />
            <SubPara size="xs" className="text-[11px]">
              Leaving this empty will not send any events to this endpoint.
              Select or create event types to receive deliveries.
            </SubPara>
          </div>

          {/* Enabled Status Toggle */}
          <div className="pt-2">
            <label
              htmlFor="edit-endpoint-enabled"
              className="flex items-center justify-between p-3 rounded-none border border-border bg-secondary2/50 cursor-pointer hover:bg-secondary2 transition-colors"
            >
              <div>
                <SubPara size="xs" weight="medium" variant="foreground" className="font-semibold">
                  Delivery Enabled
                </SubPara>
                <SubPara size="xs" className="text-[11px]">
                  When enabled, events matching this application will be
                  dispatched to this URL.
                </SubPara>
              </div>
              <input
                id="edit-endpoint-enabled"
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                disabled={mutation.isPending}
                className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
              />
            </label>
          </div>

          {/* Modal Actions */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={mutation.isPending}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending || !url.trim()}
              className="text-xs"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-1.5 h-3.5 w-3.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
