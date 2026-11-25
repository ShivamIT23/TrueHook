"use client";

import { AlertCircle, Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEventTypeMutation } from "../hooks/useEventTypes";
import type {
  CreateEventTypeState,
  EventType,
} from "@/types";

interface CreateEventTypeModalProps {
  isOpen: boolean;
  applicationId: string;
  onClose: () => void;
  onSuccess?: (eventType: EventType) => void;
}

export function CreateEventTypeModal({
  isOpen,
  applicationId,
  onClose,
  onSuccess,
}: CreateEventTypeModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    CreateEventTypeState["errors"]
  >({});

  const mutation = useCreateEventTypeMutation(applicationId);

  if (!isOpen) return null;

  const handleClose = () => {
    if (!mutation.isPending) {
      setFieldErrors({});
      setName("");
      setDescription("");
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    try {
      const created = await mutation.mutateAsync({ name, description });
      if (created && onSuccess) {
        onSuccess(created);
      }
      handleClose();
    } catch (err: unknown) {
      const errorObj = err as CreateEventTypeState;
      if (errorObj?.errors) {
        setFieldErrors(errorObj.errors);
      } else {
        setFieldErrors({
          _form: [(err as Error)?.message || "Failed to create event type."],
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
              Create Event Type
            </SubHeading>
            <SubPara size="xs" className="mt-1">
              Define an event identifier that applications and endpoints can
              listen to.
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

        {/* Error Banner */}
        {formErrorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-none border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formErrorMessage}</span>
          </div>
        )}

        {/* Creation Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="event-name"
              className="text-xs font-medium text-foreground"
            >
              Event Identifier <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. invoice.paid or user.created"
              disabled={mutation.isPending}
              aria-invalid={Boolean(fieldErrors?.name)}
              className="h-10 text-xs font-mono border-border bg-canvas placeholder:font-sans focus:border-primary focus:ring-ring"
            />
            <SubPara size="xs" className="text-[11px]">
              Recommended convention: dot-separated namespaces (e.g.{" "}
              <code className="text-foreground font-semibold font-mono">order.completed</code>).
            </SubPara>
            {fieldErrors?.name && (
              <SubPara size="xs" variant="destructive">{fieldErrors.name[0]}</SubPara>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="event-description"
              className="text-xs font-medium text-foreground"
            >
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="event-description"
              name="description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe when this event is fired and what payload data it contains..."
              disabled={mutation.isPending}
              aria-invalid={Boolean(fieldErrors?.description)}
              className="resize-none text-xs border-border bg-canvas focus:border-primary focus:ring-ring"
            />
            <SubPara size="xs" className="text-[11px]">
              Must be at least 10 characters long.
            </SubPara>
            {fieldErrors?.description && (
              <SubPara size="xs" variant="destructive">
                {fieldErrors.description[0]}
              </SubPara>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={handleClose}
              className="h-9 px-4 text-xs font-medium text-muted-foreground border-border hover:bg-secondary2 hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="h-9 px-4 text-xs font-medium"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  <span>Create Event Type</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
