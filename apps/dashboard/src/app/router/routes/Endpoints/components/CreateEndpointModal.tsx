"use client";

import { AlertCircle, Globe, Key, Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EventTypeMultiSelect } from "./EventTypeMultiSelect";
import type { EventType } from "@/types";
import { useCreateEndpointMutation } from "../hooks/useEndpoints";
import type { CreateEndpointState, Endpoint } from "@/types";

const createEndpointSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Endpoint URL is required.")
    .url("Must be a valid URL.")
    .refine((v) => v.startsWith("http://") || v.startsWith("https://"), {
      message: "URL must begin with http:// or https://",
    }),
  secret: z.string().trim().optional(),
  event_type_ids: z.array(z.string()),
});

interface CreateEndpointModalProps {
  isOpen: boolean;
  applicationId: string;
  eventTypes?: EventType[];
  onClose: () => void;
  onSuccess?: (endpoint: Endpoint) => void;
}

export function CreateEndpointModal({
  isOpen,
  applicationId,
  eventTypes = [],
  onClose,
  onSuccess,
}: CreateEndpointModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const mutation = useCreateEndpointMutation(applicationId);

  const form = useForm({
    defaultValues: {
      url: "",
      secret: "",
      event_type_ids: [] as string[],
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      // Validate overall form values with Zod before submission
      const parsed = createEndpointSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(parsed.error.issues[0]?.message || "Validation failed.");
        return;
      }

      try {
        const created = await mutation.mutateAsync({
          url: parsed.data.url,
          secret: parsed.data.secret ? parsed.data.secret : undefined,
          event_type_ids: parsed.data.event_type_ids,
        });
        if (created && onSuccess) {
          onSuccess(created);
        }
        form.reset();
        onClose();
      } catch (err: unknown) {
        const errorObj = err as CreateEndpointState;
        if (errorObj?.errors?._form?.[0]) {
          setServerError(errorObj.errors._form[0]);
        } else if (errorObj?.errors?.url?.[0]) {
          setServerError(errorObj.errors.url[0]);
        } else {
          setServerError((err as Error)?.message || "Failed to register endpoint.");
        }
      }
    },
  });

  if (!isOpen) return null;

  const handleClose = () => {
    if (!mutation.isPending) {
      setServerError(null);
      form.reset();
      onClose();
    }
  };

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
      <div className="relative z-10 w-full max-w-lg rounded-none border border-border bg-canvas p-6 shadow-xl animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <SubHeading as="h2" size="lg" variant="foreground">
              Register Webhook Endpoint
            </SubHeading>
            <SubPara size="xs" className="mt-1">
              Provide an HTTPS destination URL to receive event webhook
              dispatches.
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
        {serverError && (
          <div className="mt-4 flex items-center gap-2.5 rounded-none border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <SubPara size="xs" variant="destructive">{serverError}</SubPara>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="mt-6 space-y-4"
        >
          {/* Destination URL */}
          <form.Field
            name="url"
            validators={{
              onChange: ({ value }) => {
                const res = createEndpointSchema.shape.url.safeParse(value);
                return res.success ? undefined : res.error.issues[0]?.message;
              },
            }}
          >
            {(field) => {
              const fieldError = field.state.meta.errors[0];
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="create-endpoint-url"
                      className="text-xs font-semibold text-foreground"
                    >
                      Endpoint URL
                    </Label>
                    <span className="text-[11px] text-muted-foreground">
                      Required • HTTPS recommended
                    </span>
                  </div>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="create-endpoint-url"
                      type="url"
                      placeholder="https://api.yourdomain.com/webhooks"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={mutation.isPending}
                      required
                      className={`pl-9 font-mono text-xs ${
                        fieldError
                          ? "border-destructive focus-visible:ring-destructive"
                          : "border-input"
                      }`}
                    />
                  </div>
                  {fieldError ? (
                    <SubPara size="xs" variant="destructive" className="text-[11px] font-medium">
                      {String(fieldError)}
                    </SubPara>
                  ) : (
                    <SubPara size="xs" className="text-[11px]">
                      Must be an active HTTP/HTTPS endpoint capable of accepting POST
                      requests.
                    </SubPara>
                  )}
                </div>
              );
            }}
          </form.Field>

          {/* Optional Webhook Secret */}
          <form.Field
            name="secret"
            validators={{
              onChange: ({ value }) => {
                const res = createEndpointSchema.shape.secret.safeParse(value);
                return res.success ? undefined : res.error.issues[0]?.message;
              },
            }}
          >
            {(field) => {
              const fieldError = field.state.meta.errors[0];
              return (
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="create-endpoint-secret"
                      className="text-xs font-semibold text-foreground"
                    >
                      Signing Secret{" "}
                      <span className="text-muted-foreground font-normal">
                        (Optional)
                      </span>
                    </Label>
                    <span className="text-[11px] text-muted-foreground">
                      Auto-generated if empty
                    </span>
                  </div>
                  <div className="relative">
                    <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="create-endpoint-secret"
                      type="text"
                      placeholder="whsec_customsecret..."
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      disabled={mutation.isPending}
                      className={`pl-9 font-mono text-xs ${
                        fieldError
                          ? "border-destructive focus-visible:ring-destructive"
                          : "border-input"
                      }`}
                    />
                  </div>
                  {fieldError ? (
                    <SubPara size="xs" variant="destructive" className="text-[11px] font-medium">
                      {String(fieldError)}
                    </SubPara>
                  ) : (
                    <SubPara size="xs" className="text-[11px]">
                      Leave empty to let TrueHook generate a cryptographically secure
                      HMAC secret (`whsec_...`).
                    </SubPara>
                  )}
                </div>
              );
            }}
          </form.Field>

          {/* Subscribed Event Types Multi-Select */}
          <form.Field name="event_type_ids">
            {(field) => (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Subscribed Event Types
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    {field.state.value.length === 0
                      ? "No events will be sent"
                      : `${field.state.value.length} selected`}
                  </span>
                </div>
                <EventTypeMultiSelect
                  applicationId={applicationId}
                  eventTypes={eventTypes}
                  selectedIds={field.state.value}
                  onChange={(ids) => field.handleChange(ids)}
                  disabled={mutation.isPending}
                />
                <SubPara size="xs" className="text-[11px]">
                  Leaving this empty will not send any events to this endpoint.
                  Select or create event types to receive deliveries.
                </SubPara>
              </div>
            )}
          </form.Field>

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
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  disabled={!canSubmit || mutation.isPending || Boolean(isSubmitting)}
                  className="text-xs"
                >
                  {mutation.isPending || isSubmitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Register Endpoint
                    </>
                  )}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </div>
    </div>
  );
}
