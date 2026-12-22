"use client";

import { useEffect } from "react";
import { Check, CircleAlert, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useToastStore } from "@/stores/toasts";
import type { ToastItem } from "@/stores/toasts/types";
import { toastVariants } from "@/shared/lib/motion";

function ToastMessage({ toast }: { toast: ToastItem }) {
  const dismissToast = useToastStore((state) => state.dismissToast);

  useEffect(() => {
    // Each notification owns an independent timeout so multiple toasts do not dismiss one another.
    const timeout = window.setTimeout(() => dismissToast(toast.id), 4000);
    return () => window.clearTimeout(timeout);
  }, [dismissToast, toast.id]);

  const Icon =
    toast.kind === "success"
      ? Check
      : toast.kind === "error"
        ? CircleAlert
        : Info;

  return (
    <motion.div
      className="flex items-center gap-[11px] rounded-[15px] border border-border bg-raised px-3.5 py-[13px] text-foreground shadow-panel"
      role={toast.kind === "error" ? "alert" : "status"}
      variants={toastVariants}
      layout="position"
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-full ${
          toast.kind === "success"
            ? "bg-success/15 text-success"
            : toast.kind === "error"
              ? "bg-danger/15 text-danger"
              : "bg-accent/15 text-accent"
        }`}
      >
        <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="flex-1 text-xs leading-normal">{toast.message}</span>
      <button
        className="grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent text-muted hover:bg-border hover:text-foreground"
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <div className="fixed right-[22px] bottom-[22px] z-[80] grid w-[min(360px,calc(100vw-32px))] gap-2.5 max-[680px]:right-4 max-[680px]:bottom-[88px]">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastMessage key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
