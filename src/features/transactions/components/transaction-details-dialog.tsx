"use client";

import { Pencil, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import type { Transaction } from "../model/types";
import { formatTransactionDate } from "../lib/transaction-format";
import { formatMoney } from "@/shared/lib/format-money";
import { Button } from "@/shared/components/ui/button";
import { dialogVariants } from "@/shared/lib/motion";

const iconButtonClasses =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-[11px] border border-border bg-surface text-muted transition hover:bg-raised hover:text-foreground";

export function TransactionDetailsDialog({
  transaction,
  currency,
  onClose,
  onEdit,
}: {
  transaction: Transaction;
  currency: "USD" | "TOMAN";
  onClose: () => void;
  onEdit: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isIncome = transaction.type === "income";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(500px,calc(100vw-32px))] overflow-y-auto rounded-[24px] border border-border bg-surface p-0 text-foreground shadow-panel backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      aria-labelledby={titleId}
      variants={dialogVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="p-6 max-[540px]:p-5">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 text-[10px] font-semibold tracking-[0.13em] text-muted uppercase">
              Transaction details
            </p>
            <h2 className="m-0 break-words text-xl font-semibold" id={titleId}>
              {transaction.description || "No description"}
            </h2>
          </div>
          <button
            className={iconButtonClasses}
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <p
          className={`mb-5 break-all text-[clamp(23px,7vw,34px)] font-bold tracking-[-0.05em] ${
            isIncome ? "text-success" : "text-foreground"
          }`}
        >
          {isIncome ? "+" : "−"}
          {formatMoney(transaction.amount, currency)}
        </p>

        <dl className="m-0 divide-y divide-border rounded-2xl border border-border px-4">
          <div className="flex items-start justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-xs text-muted">Type</dt>
            <dd className="m-0 text-right text-sm font-medium">
              {isIncome ? "Income" : "Expense"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-xs text-muted">Category</dt>
            <dd className="m-0 max-w-[70%] break-words text-right text-sm font-medium">
              {transaction.category}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-xs text-muted">Date</dt>
            <dd className="m-0 text-right text-sm font-medium">
              {formatTransactionDate(transaction.date)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex justify-end">
          <Button
            className="min-h-11 px-4 text-sm"
            type="button"
            onClick={onEdit}
          >
            <Pencil size={15} aria-hidden="true" />
            Edit transaction
          </Button>
        </div>
      </div>
    </motion.dialog>
  );
}

