"use client";

import { useState } from "react";
import { DeleteConfirmDialog } from "@/app/router/shared/Dialogs/DeleteConfirmDialog";
import { useDeleteEndpointMutation } from "../hooks/useEndpoints";
import type { Endpoint } from "@/types";

interface DeleteEndpointDialogProps {
  isOpen: boolean;
  endpoint: Endpoint | null;
  applicationId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DeleteEndpointDialog({
  isOpen,
  endpoint,
  applicationId,
  onClose,
  onSuccess,
}: DeleteEndpointDialogProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const mutation = useDeleteEndpointMutation(applicationId);

  if (!isOpen || !endpoint) return null;

  const handleClose = () => {
    if (!mutation.isPending) {
      setErrorMessage(null);
      onClose();
    }
  };

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      await mutation.mutateAsync(endpoint.id);
      if (onSuccess) {
        onSuccess();
      }
      handleClose();
    } catch (err: unknown) {
      setErrorMessage(
        (err as Error)?.message || "Failed to delete the endpoint.",
      );
    }
  };

  return (
    <DeleteConfirmDialog
      isOpen={isOpen}
      title="Delete Webhook Endpoint?"
      description="Are you sure you want to delete this endpoint? TrueHook will immediately stop sending webhook dispatches to:"
      details={
        <div className="rounded-none border border-border bg-secondary2/50 p-2 font-mono text-xs text-foreground break-all">
          {endpoint.url}
        </div>
      }
      warningText="This action is permanent and cannot be undone."
      errorMessage={errorMessage}
      isPending={mutation.isPending}
      onClose={handleClose}
      onConfirm={handleDelete}
      confirmLabel="Delete Endpoint"
    />
  );
}
