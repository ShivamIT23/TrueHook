"use client";

import { AlertCircle, Loader2, Plus, X } from "lucide-react";
import { useActionState, useEffect } from "react";
import { createApplicationAction } from "@/actions/applications";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  type Application,
  initialCreateApplicationState,
} from "@/types";

interface CreateApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (app: Application) => void;
}

export function CreateApplicationModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateApplicationModalProps) {
  const [state, formAction, isPending] = useActionState(
    createApplicationAction,
    initialCreateApplicationState,
  );

  useEffect(() => {
    if (state.success && state.application) {
      toast({
        message: `Application "${state.application.name}" created`,
        state: "success",
      });
      onSuccess(state.application);
      onClose();
    }
  }, [state.success, state.application, onSuccess, onClose]);

  if (!isOpen) return null;

  const formErrorMessage =
    state.errors?._form?.[0] || (!state.success && state.message);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg rounded-lg border border-border bg-canvas p-3 shadow-xl transition-all sm:p-5">
        <div className="flex items-start justify-between pb-4 border-b border-border">
          <div>
            <SubHeading as="h2" size="lg" variant="foreground">
              Create New Application
            </SubHeading>
            <SubPara size="xs" className="mt-1">
              Set up a distinct source environment for dispatching webhooks.
            </SubPara>
          </div>
          <XButton
            width={32}
            height={32}
            borderStyle="none"
            onClick={onClose}
            aria-label="Close dialog"
            title="Close"
          >
            <X className="h-5 w-5" />
          </XButton>
        </div>

        {formErrorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-none border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formErrorMessage}</span>
          </div>
        )}

        <form action={formAction} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="create-app-name" className="text-xs font-medium text-foreground">
              Application Name <span className="text-primary">*</span>
            </Label>
            <Input
              id="create-app-name"
              name="name"
              type="text"
              required
              placeholder="e.g. Acme Billing Production"
              aria-invalid={Boolean(state.errors?.name)}
              className="h-10 text-sm"
            />
            {state.errors?.name && (
              <SubPara size="xs" variant="destructive">{state.errors.name[0]}</SubPara>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="create-app-description"
              className="text-xs font-medium text-foreground"
            >
              Description <span className="text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Textarea
              id="create-app-description"
              name="description"
              rows={3}
              placeholder="What events will this application dispatch?"
              aria-invalid={Boolean(state.errors?.description)}
              className="text-sm resize-none"
            />
            {state.errors?.description && (
              <SubPara size="xs" variant="destructive">
                {state.errors.description[0]}
              </SubPara>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="create-app-logo"
              className="text-xs font-medium text-foreground"
            >
              Logo URL <span className="text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Input
              id="create-app-logo"
              name="logo_url"
              type="url"
              placeholder="https://example.com/logo.png"
              aria-invalid={Boolean(state.errors?.logo_url)}
              className="h-10 text-sm"
            />
            {state.errors?.logo_url && (
              <SubPara size="xs" variant="destructive">
                {state.errors.logo_url[0]}
              </SubPara>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={isPending}
              className="bg-foreground text-background hover:bg-foreground hover:text-background"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating...</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  <span>Create Application</span>
                </span>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
