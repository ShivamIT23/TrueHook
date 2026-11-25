"use client";

import { AlertCircle, Loader2, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { updateApplicationAction } from "@/actions/applications";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import type { Application, UpdateApplicationState } from "@/types";

export interface EditApplicationModalProps {
  isOpen: boolean;
  application: Application | null;
  onClose: () => void;
  onSuccess: (app: Application) => void;
}

export function EditApplicationModal({
  isOpen,
  application,
  onClose,
  onSuccess,
}: EditApplicationModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [errors, setErrors] = useState<UpdateApplicationState["errors"]>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      setName(application.name || "");
      setDescription(application.description || "");
      setLogoUrl(application.logo_url || "");
      setErrors({});
      setGeneralError(null);
    }
  }, [application, isOpen]);

  if (!isOpen || !application) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);
    setIsPending(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("logo_url", logoUrl);

    try {
      const res = await updateApplicationAction(
        application.id,
        { success: false },
        formData
      );

      if (res.success && res.application) {
        toast({
          message: `Application "${res.application.name}" updated`,
          state: "success",
        });
        onSuccess(res.application);
        onClose();
        return;
      }

      if (res.errors) {
        setErrors(res.errors);
      }
      if (res.message) {
        setGeneralError(res.message);
      }
    } catch (err: unknown) {
      setGeneralError(
        err instanceof Error ? err.message : "Failed to update application."
      );
    } finally {
      setIsPending(false);
    }
  };

  const formErrorMessage =
    errors?._form?.[0] || generalError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isPending) onClose();
        }}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg rounded-lg border border-border bg-canvas p-3 shadow-xl transition-all sm:p-5">
        <div className="flex items-start justify-between pb-4 border-b border-border">
          <div>
            <SubHeading as="h2" size="lg" variant="foreground">
              Edit Application
            </SubHeading>
            <SubPara size="xs" className="mt-1">
              Update your application workspace settings and metadata.
            </SubPara>
          </div>
          <XButton
            width={32}
            height={32}
            borderStyle="none"
            onClick={onClose}
            disabled={isPending}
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="edit-app-name"
              className="text-xs font-medium text-foreground"
            >
              Application Name <span className="text-primary">*</span>
            </Label>
            <Input
              id="edit-app-name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              placeholder="e.g. Acme Billing Production"
              aria-invalid={Boolean(errors?.name)}
              className="h-10 text-sm"
            />
            {errors?.name && (
              <SubPara size="xs" variant="destructive">
                {errors.name[0]}
              </SubPara>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-app-description"
              className="text-xs font-medium text-foreground"
            >
              Description{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </Label>
            <Textarea
              id="edit-app-description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              placeholder="What events will this application dispatch?"
              aria-invalid={Boolean(errors?.description)}
              className="text-sm resize-none"
            />
            {errors?.description && (
              <SubPara size="xs" variant="destructive">
                {errors.description[0]}
              </SubPara>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-app-logo"
              className="text-xs font-medium text-foreground"
            >
              Logo URL{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </Label>
            <Input
              id="edit-app-logo"
              name="logo_url"
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              disabled={isPending}
              placeholder="https://example.com/logo.png"
              aria-invalid={Boolean(errors?.logo_url)}
              className="h-10 text-sm"
            />
            {errors?.logo_url && (
              <SubPara size="xs" variant="destructive">
                {errors.logo_url[0]}
              </SubPara>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={isPending}
              className="bg-foreground text-background hover:bg-foreground hover:text-background text-xs gap-1.5 cursor-pointer transition-all duration-150 hover:scale-105 active:scale-[0.98]"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
