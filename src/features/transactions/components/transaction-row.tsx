import { ArrowDownLeft, ArrowDownUp, Pencil, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import type { Transaction } from "../model/types";
import { formatTransactionDate } from "../lib/transaction-format";
import { formatMoney } from "@/shared/lib/format-money";
import { listItemVariants } from "@/shared/lib/motion";

const iconButtonClasses =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-[11px] border border-border bg-surface text-muted transition hover:bg-raised hover:text-foreground";

export function TransactionRow({
  transaction,
  currency,
  index,
  onView,
  onEdit,
  onDelete,
}: {
  transaction: Transaction;
  currency: "USD" | "TOMAN";
  index: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const income = transaction.type === "income";

  return (
    <motion.article
      className="grid grid-cols-[minmax(0,1.3fr)_minmax(90px,0.8fr)_minmax(110px,0.7fr)_minmax(105px,0.65fr)_78px] items-center gap-4 border-t border-border px-5 py-4 first:border-t-0 hover:bg-raised/40 max-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] max-[760px]:gap-x-3 max-[760px]:gap-y-2 max-[540px]:px-4"
      layout="position"
      variants={listItemVariants}
      custom={index}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <button
        className="col-span-4 grid min-w-0 cursor-pointer grid-cols-[minmax(0,1.3fr)_minmax(90px,0.8fr)_minmax(110px,0.7fr)_minmax(105px,0.65fr)] items-center gap-4 border-0 bg-transparent p-0 text-left text-foreground max-[760px]:col-span-2 max-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] max-[760px]:gap-x-3 max-[760px]:gap-y-2"
        type="button"
        onClick={onView}
        aria-haspopup="dialog"
        aria-label={`View transaction: ${transaction.description || "No description"}, ${formatMoney(transaction.amount, currency)}`}
      >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${
            income ? "bg-success/12 text-success" : "bg-accent/12 text-accent"
          }`}
          aria-hidden="true"
        >
          {income ? (
            <ArrowDownLeft size={18} />
          ) : (
            <ArrowDownUp size={18} />
          )}
        </span>
        <div className="min-w-0">
          <p
            className="m-0 max-w-full truncate text-sm font-semibold text-foreground"
            title={transaction.description || "No description"}
          >
            {transaction.description || "No description"}
          </p>
          <p className="mt-1 truncate text-xs text-muted">
            <span className="min-[761px]:hidden">
              {transaction.category}
            </span>
          </p>
        </div>
      </div>
      <span
        className="min-w-0 truncate text-xs text-subtle max-[760px]:hidden"
        title={transaction.category}
      >
        {transaction.category}
      </span>
      <span className="min-w-0 truncate text-xs text-subtle max-[760px]:col-start-1 max-[760px]:row-start-2 max-[760px]:pl-[52px]">
        {formatTransactionDate(transaction.date)}
      </span>
      <div className="min-w-0 text-right">
        <p
          className={`m-0 max-w-full truncate text-sm font-semibold tabular-nums ${
            income ? "text-success" : "text-foreground"
          }`}
          title={`${income ? "+" : "−"}${formatMoney(transaction.amount, currency)}`}
        >
          {income ? "+" : "−"}
          {formatMoney(transaction.amount, currency)}
        </p>
        <p className="mt-1 truncate text-[10px] text-muted">
          {income ? "Income" : "Expense"}
        </p>
      </div>
      </button>
      <div
        className="relative z-[1] flex justify-end gap-1.5 max-[760px]:col-start-2 max-[760px]:row-start-2"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <button
          className={iconButtonClasses}
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${transaction.description}`}
        >
          <Pencil size={14} aria-hidden="true" />
        </button>
        <button
          className={`${iconButtonClasses} hover:border-danger/30 hover:text-danger`}
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${transaction.description}`}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

