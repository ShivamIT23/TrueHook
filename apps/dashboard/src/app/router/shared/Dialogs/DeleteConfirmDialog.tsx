"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SubHeading } from "@/components/ui/sub-heading";
import { SubPara } from "@/components/ui/sub-para";
import { XButton } from "@/components/ui/x-button";

export interface DeleteConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  details?: ReactNode;
  warningText?: string;
  errorMessage?: string | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function DeleteConfirmDialog({
  isOpen,
  title,
  description,
  details,
  warningText = "This action is permanent and cannot be undone.",
  errorMessage,
  isPending,
  onClose,
  onConfirm,
  confirmLabel = "Delete Permanently",
  cancelLabel = "Cancel",
}: DeleteConfirmDialogProps) {
  if (!isOpen) return null;

  const handleClose = () => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog backdrop"
        className="fixed inset-0 bg-foreground/50 backdrop-blur-xs transition-opacity cursor-default border-0 p-0 m-0"
        onClick={handleClose}
      />

      {/* Dialog Card */}
      <div className="relative z-10 w-full max-w-md rounded-none border border-border bg-canvas p-6 shadow-xl animate-in fade-in zoom-in-95 sm:p-7">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <SubHeading as="h2" size="lg" variant="foreground">
                {title}
              </SubHeading>
              <SubPara size="xs" className="mt-1.5 leading-relaxed">
                {description}
              </SubPara>
              {details && <div className="mt-2.5">{details}</div>}
              {warningText && (
                <SubPara size="xs" variant="destructive" className="mt-2.5 font-medium">
                  {warningText}
                </SubPara>
              )}
            </div>
          </div>
          <XButton
            width={32}
            height={32}
            onClick={handleClose}
            disabled={isPending}
            borderStyle="none"
            aria-label="Close dialog"
            title="Close"
          >
            <X className="h-5 w-5" />
          </XButton>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-none border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
            className="text-xs transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
            className="text-xs gap-1.5 transition-all duration-150 hover:scale-105 active:scale-[0.98] cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>{confirmLabel}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
