"use client";

import { useEffect, useId, useRef } from "react";
import { motion } from "motion/react";
import { dialogVariants } from "@/shared/lib/motion";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Native modal ownership remains inside this component; parents decide whether the confirmation state can close.
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <motion.dialog
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] overflow-y-auto rounded-[22px] border border-border bg-surface p-6 text-foreground shadow-panel backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      variants={dialogVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const clickedOutside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;

        if (clickedOutside) onCancel();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 className="m-0 text-[17px] font-semibold" id={titleId}>
        {title}
      </h2>
      <p className="mt-2.5 mb-0 text-xs leading-relaxed text-muted" id={messageId}>
        {message}
      </p>
      <div className="mt-[23px] flex justify-end gap-[9px]">
        <button
          className="min-h-[39px] cursor-pointer rounded-[11px] border border-border bg-raised px-3.5 text-foreground"
          type="button"
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          className="min-h-[39px] cursor-pointer rounded-[11px] border border-transparent bg-danger px-3.5 font-semibold text-[#211314]"
          type="button"
          autoFocus
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </motion.dialog>
  );
}
