"use client";

import { useActionState, useEffect } from "react";
import { deleteApplicationAction } from "@/actions/applications";
import { toast } from "@/components/ui/toast";
import { DeleteConfirmDialog } from "@/app/router/shared/Dialogs/DeleteConfirmDialog";
import type { Application } from "@/types";

interface DeleteApplicationDialogProps {
  isOpen: boolean;
  application: Application;
  onClose: () => void;
  onSuccess: (deletedId: string) => void;
}

export function DeleteApplicationDialog({
  isOpen,
  application,
  onClose,
  onSuccess,
}: DeleteApplicationDialogProps) {
  const [state, formAction, isPending] = useActionState(
    async (_prev: { success: boolean; message?: string }, formData: FormData) => {
      const id = (formData.get("applicationId") as string) || application.id;
      return await deleteApplicationAction(id);
    },
    { success: false },
  );

  useEffect(() => {
    if (state.success) {
      toast({
        message: `Application "${application.name}" deleted`,
        state: "success",
      });
      onSuccess(application.id);
      onClose();
    }
  }, [state.success, application.id, application.name, onSuccess, onClose]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const formData = new FormData();
    formData.append("applicationId", application.id);
    formAction(formData);
  };

  return (
    <DeleteConfirmDialog
      isOpen={isOpen}
      title="Delete Application"
      description={`Are you sure you want to permanently delete "${application.name}"?`}
      details={
        <div className="rounded-none bg-secondary2/50 p-2.5 text-xs text-muted-foreground border border-border">
          ⚠️ This will cascade-delete all registered webhooks, endpoints, and
          delivery histories associated with this application.
        </div>
      }
      warningText="This action is permanent and cannot be undone."
      errorMessage={state.message}
      isPending={isPending}
      onClose={onClose}
      onConfirm={handleConfirm}
      confirmLabel="Delete Application"
    />
  );
}
