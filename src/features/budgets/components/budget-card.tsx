"use client";

import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert, Trash2, WalletCards } from "lucide-react";
import { motion } from "motion/react";
import type { Budget } from "../model/types";
import type { Currency } from "@/shared/types/currency";
import { formatMoney } from "@/shared/lib/format-money";
import { formatBudgetPercentage } from "../model/budget-utils";
import { listItemVariants, progressTransition } from "@/shared/lib/motion";

type BudgetCardProps = {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  monthLabel: string;
  currency: Currency;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
};

function getBudgetStatus(percentage: number) {
  if (percentage > 100) {
    return {
      label: "Over budget",
      Icon: ShieldAlert,
      styles: "bg-danger/10 text-danger",
      bar: "bg-danger",
    };
  }
  if (percentage === 100) {
    return {
      label: "At the limit",
      Icon: AlertTriangle,
      styles: "bg-[#f0b342]/15 text-foreground",
      bar: "bg-[#e2a72f]",
    };
  }
  if (percentage >= 80) {
    return {
      label: "Almost at limit",
      Icon: AlertTriangle,
      styles: "bg-[#f0b342]/15 text-foreground",
      bar: "bg-[#e2a72f]",
    };
  }
  if (percentage > 0) {
    return {
      label: "On track",
      Icon: CheckCircle2,
      styles: "bg-success/10 text-success",
      bar: "bg-success",
    };
  }
  return {
    label: "No spending yet",
    Icon: WalletCards,
    styles: "bg-raised text-muted",
    bar: "bg-accent",
  };
}

export function BudgetCard({
  budget,
  spent,
  remaining,
  percentage,
  monthLabel,
  currency,
  index,
  onEdit,
  onDelete,
}: BudgetCardProps) {
  const status = getBudgetStatus(percentage);
  const StatusIcon = status.Icon;

  return (
    <motion.article
      className="min-w-0 rounded-[23px] border border-border bg-surface p-5 shadow-panel max-[540px]:rounded-[20px] max-[540px]:p-4"
      layout="position"
      variants={listItemVariants}
      custom={index}
      exit="exit"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-accent/10 text-accent">
            <WalletCards size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="m-0 truncate text-sm font-semibold">{budget.category}</h2>
            <p className="mt-1 text-[11px] text-muted">
              Monthly limit · {monthLabel}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            className="inline-grid size-9 cursor-pointer place-items-center rounded-[11px] border border-border bg-surface text-muted hover:bg-raised hover:text-foreground"
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${budget.category} budget`}
          >
            <Pencil size={14} aria-hidden="true" />
          </button>
          <button
            className="inline-grid size-9 cursor-pointer place-items-center rounded-[11px] border border-border bg-surface text-muted hover:border-danger/30 hover:bg-danger/5 hover:text-danger"
            type="button"
            onClick={onDelete}
            aria-label={`Remove ${budget.category} budget`}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-3">
        <div className="min-w-0">
          <p className="m-0 text-[11px] text-muted">Spent</p>
          <p className="mt-1.5 mb-0 truncate text-xl font-semibold tracking-[-0.04em]" title={formatMoney(spent, currency)}>
            {formatMoney(spent, currency)}
          </p>
        </div>
        <div className="min-w-0 text-right">
          <p className="m-0 text-[11px] text-muted">Monthly limit</p>
          <p className="mt-1.5 mb-0 truncate text-sm font-semibold" title={formatMoney(budget.limit, currency)}>
            {formatMoney(budget.limit, currency)}
          </p>
        </div>
      </div>

      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-raised"
        role="progressbar"
        aria-label={`${budget.category} budget used`}
        aria-valuenow={Math.min(100, Math.round(percentage))}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={`h-full rounded-full ${status.bar}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, percentage)}%` }}
          transition={progressTransition}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${status.styles}`}>
          <StatusIcon size={13} aria-hidden="true" />
          {status.label}
          <span className="ml-0.5 tabular-nums">{formatBudgetPercentage(percentage)}</span>
        </span>
        <p className="m-0 min-w-0 break-words text-[11px] text-muted max-[400px]:basis-full max-[400px]:text-left">
          {percentage > 100
            ? `${formatMoney(spent - budget.limit, currency)} over limit`
            : percentage === 100
              ? "At the budget limit"
              : `${formatMoney(remaining, currency)} remaining`}
        </p>
      </div>
    </motion.article>
  );
}
