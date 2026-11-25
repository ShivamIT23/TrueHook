"use client";

import { useState } from "react";
import { DeleteConfirmDialog } from "@/app/router/shared/Dialogs/DeleteConfirmDialog";
import { useDeleteEventTypeMutation } from "../hooks/useEventTypes";
import type { EventType } from "@/types";

interface DeleteEventTypeDialogProps {
  isOpen: boolean;
  applicationId: string;
  eventType: EventType | null;
  onClose: () => void;
  onSuccess?: (deletedId: string) => void;
}

export function DeleteEventTypeDialog({
  isOpen,
  applicationId,
  eventType,
  onClose,
  onSuccess,
}: DeleteEventTypeDialogProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const mutation = useDeleteEventTypeMutation(applicationId);

  if (!isOpen || !eventType) return null;

  const handleClose = () => {
    if (!mutation.isPending) {
      setErrorMessage(null);
      onClose();
    }
  };

  const handleDelete = async () => {
    setErrorMessage(null);

    try {
      await mutation.mutateAsync(eventType.id);
      if (onSuccess) {
        onSuccess(eventType.id);
      }
      handleClose();
    } catch (err: unknown) {
      setErrorMessage(
        (err as Error)?.message || "Failed to delete event type.",
      );
    }
  };

  return (
    <DeleteConfirmDialog
      isOpen={isOpen}
      title="Delete Event Type"
      description="Are you sure you want to delete this event identifier? Any active webhooks listening exclusively to this event type will no longer receive deliveries."
      details={
        <div className="font-mono font-semibold text-foreground bg-secondary2 px-2 py-1 rounded-none border border-border text-xs break-all">
          {eventType.name}
        </div>
      }
      warningText="This action cannot be undone."
      errorMessage={errorMessage}
      isPending={mutation.isPending}
      onClose={handleClose}
      onConfirm={handleDelete}
      confirmLabel="Delete Event Type"
    />
  );
}
