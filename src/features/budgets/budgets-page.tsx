"use client";

import {
  Plus,
  WalletCards,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useBudgetsStore } from "@/features/budgets/providers/budgets-provider";
import { getBudgetSummaries } from "@/features/budgets/model/budget-utils";
import {
  getMonthLabel,
  getMonthTransactions,
} from "@/features/transactions/model/transaction-period";
import { useCurrentMonth } from "@/features/budgets/hooks/use-current-month";
import type { Budget } from "@/features/budgets/model/types";
import { useTransactionsStore } from "@/features/transactions/providers/transactions-provider";
import { ConfirmDialog } from "@/shared/components/ui/dialog/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { useToastStore } from "@/stores/toasts";
import { usePreferencesStore } from "@/providers/theme-provider";
import { formatMoney } from "@/shared/lib/format-money";
import { listContainerVariants } from "@/shared/lib/motion";
import { BudgetCard } from "./components/budget-card";
import {
  BudgetFormDialog,
  type BudgetFormValues,
} from "./components/budget-form-dialog";
import { hasPersistenceFailure } from "@/shared/lib/persistence-error";

export function BudgetsPage() {
  const budgets = useBudgetsStore((state) => state.budgets);
  const hasBudgetsHydrated = useBudgetsStore((state) => state.hasHydrated);
  const setBudget = useBudgetsStore((state) => state.setBudget);
  const deleteBudget = useBudgetsStore((state) => state.deleteBudget);
  const transactions = useTransactionsStore((state) => state.transactions);
  const categories = useTransactionsStore((state) => state.categories);
  const incomeCategories = useTransactionsStore(
    (state) => state.incomeCategories,
  );
  const hasTransactionsHydrated = useTransactionsStore(
    (state) => state.hasHydrated,
  );
  const currency = usePreferencesStore((state) => state.currency);
  const showToast = useToastStore((state) => state.showToast);
  const currentMonth = useCurrentMonth();
  const [monthOverride, setMonthOverride] = useState("");
  const month = monthOverride || currentMonth;
  const [formBudget, setFormBudget] = useState<Budget | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);

  const availableCategories = useMemo(
    () =>
      [...categories, ...budgets.map(({ category }) => category)]
        .filter(
          (category) =>
            !incomeCategories.some(
              (incomeCategory) =>
                incomeCategory.toLocaleLowerCase() ===
                  category.toLocaleLowerCase() &&
                !categories.some(
                  (expenseCategory) =>
                    expenseCategory.toLocaleLowerCase() ===
                    category.toLocaleLowerCase(),
                ),
            ),
        )
        .filter(
        (category, index, list) =>
          list.findIndex(
            (candidate) =>
              candidate.toLocaleLowerCase() === category.toLocaleLowerCase(),
          ) === index,
        ),
    [budgets, categories, incomeCategories],
  );
  const categoriesWithoutBudget = useMemo(
    () =>
      availableCategories.filter(
        (category) =>
          !budgets.some(
            (budget) =>
              budget.category.toLocaleLowerCase() ===
              category.toLocaleLowerCase(),
          ),
      ),
    [availableCategories, budgets],
  );
  const expenseBudgets = useMemo(
    () =>
      budgets.filter((budget) =>
        categories.some(
          (category) =>
            category.toLocaleLowerCase() ===
            budget.category.toLocaleLowerCase(),
        ),
      ),
    [budgets, categories],
  );
  const summaries = useMemo(
    () =>
      month ? getBudgetSummaries(expenseBudgets, transactions, month) : [],
    [expenseBudgets, month, transactions],
  );
  const totalLimit = summaries.reduce(
    (total, summary) => total + summary.budget.limit,
    0,
  );
  const monthTransactions = useMemo(
    () => (month ? getMonthTransactions(transactions, month) : []),
    [month, transactions],
  );
  const totalSpent = monthTransactions.reduce(
    (total, transaction) =>
      transaction.type === "expense" ? total + transaction.amount : total,
    0,
  );
  const totalRemaining = summaries.reduce(
    (total, summary) => total + summary.remaining,
    0,
  );
  const isHydrated = hasBudgetsHydrated && hasTransactionsHydrated;
  const monthLabel = month ? getMonthLabel(month) : "Current month";

  function openCreateForm() {
    const availableCategory = categoriesWithoutBudget[0];
    if (!availableCategory) {
      showToast("Every available category already has a budget.", "info");
      return;
    }
    setFormBudget(null);
    setFormOpen(true);
  }

  function saveBudget(value: BudgetFormValues) {
    if (
      !formBudget &&
      budgets.some(
        (budget) =>
          budget.category.toLocaleLowerCase() ===
          value.category.trim().toLocaleLowerCase(),
      )
    ) {
      showToast("This category already has a budget. Choose another category.", "error");
      return;
    }

    setBudget(value.category, value.limit);
    showToast(
      hasPersistenceFailure("budgets")
        ? `Budget for ${value.category} changed in this session, but could not be saved.`
        : `Monthly budget for ${value.category} saved.`,
      hasPersistenceFailure("budgets") ? "error" : "success",
    );
    setFormOpen(false);
    setFormBudget(null);
  }

  function confirmDeleteBudget() {
    if (!budgetToDelete) return;
    deleteBudget(budgetToDelete.category);
    showToast(
      hasPersistenceFailure("budgets")
        ? `Budget for ${budgetToDelete.category} removed in this session, but could not be saved.`
        : `Budget for ${budgetToDelete.category} removed.`,
      hasPersistenceFailure("budgets") ? "error" : "success",
    );
    setBudgetToDelete(null);
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-7 mt-1 flex items-end justify-between gap-4 max-[680px]:mb-5 max-[680px]:items-start">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
            Plan with confidence
          </p>
          <h1 className="m-0 text-[clamp(25px,3vw,34px)] leading-[1.12] font-semibold tracking-[-0.055em] max-[680px]:text-[27px]">
            Budgets
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            Set monthly limits and keep an eye on your spending.
          </p>
        </div>
        <Button
          className="min-h-11 shrink-0 px-4 text-sm shadow-sm hover:-translate-y-px max-[520px]:size-11 max-[520px]:px-0"
          type="button"
          onClick={openCreateForm}
        >
          <Plus size={17} aria-hidden="true" />
          <span className="max-[520px]:sr-only">Set a budget</span>
        </Button>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-border bg-surface px-4 py-3.5 shadow-panel">
        <div>
          <p className="m-0 text-xs font-semibold">{monthLabel}</p>
          <p className="mt-1 text-[11px] text-muted">
            Spending is calculated from expense transactions in this calendar month.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-muted">
          <span>Period</span>
          <input
            className="min-h-10 rounded-xl border border-border bg-raised px-3 text-xs text-foreground outline-none focus:border-accent"
            type="month"
            value={month}
            onChange={(event) => {
              if (/^\d{4}-\d{2}$/.test(event.currentTarget.value)) {
                setMonthOverride(event.currentTarget.value);
              }
            }}
          />
        </label>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3 max-[680px]:gap-2">
        <section
          className="min-w-0 rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3"
          aria-label="Total monthly budget"
        >
          <p className="m-0 text-xs text-muted">Total budget</p>
          <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em] max-[520px]:text-[15px]">
            {isHydrated ? formatMoney(totalLimit, currency) : "—"}
          </p>
        </section>
        <section
          className="min-w-0 rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3"
          aria-label="Total spent this month"
        >
          <p className="m-0 text-xs text-muted">Expenses this month</p>
          <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em] max-[520px]:text-[15px]">
            {isHydrated ? formatMoney(totalSpent, currency) : "—"}
          </p>
        </section>
        <section
          className="min-w-0 rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3"
          aria-label="Remaining budget"
        >
          <p className="m-0 text-xs text-muted">Remaining</p>
          <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em] text-success max-[520px]:text-[15px]">
            {isHydrated ? formatMoney(totalRemaining, currency) : "—"}
          </p>
        </section>
      </div>

      {!isHydrated ? (
        <section className="grid min-h-52 place-items-center rounded-[24px] border border-border bg-surface text-sm text-muted shadow-panel">
          Loading your budgets…
        </section>
      ) : summaries.length > 0 ? (
        <motion.section
          className="grid grid-cols-2 gap-4 max-[820px]:grid-cols-1"
          aria-label={`${monthLabel} category budgets`}
          variants={listContainerVariants}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence initial={false}>
            {summaries.map(({ budget, spent, remaining, percentage }, index) => {
              return (
                <BudgetCard
                  key={budget.category}
                  budget={budget}
                  spent={spent}
                  remaining={remaining}
                  percentage={percentage}
                  monthLabel={monthLabel}
                  currency={currency}
                  index={index}
                  onEdit={() => {
                    setFormBudget(budget);
                    setFormOpen(true);
                  }}
                  onDelete={() => setBudgetToDelete(budget)}
                />
              );
            })}
          </AnimatePresence>
        </motion.section>
      ) : (
        <section className="grid min-h-[310px] place-items-center rounded-[24px] border border-border bg-surface px-6 py-10 text-center shadow-panel">
          <div className="max-w-sm">
            <span className="mx-auto grid size-14 place-items-center rounded-[19px] bg-accent/10 text-accent">
              <WalletCards size={23} aria-hidden="true" />
            </span>
            <h2 className="mt-4 mb-0 text-base font-semibold">
              No category budgets yet
            </h2>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-muted">
              {transactions.length === 0
                ? "You can set a limit for any category now. Add transactions to see your spending progress."
                  : `You spent ${formatMoney(totalSpent, currency)} in ${monthLabel}. Set a category limit to start tracking progress.`}
            </p>
            <Button
              className="min-h-10 px-4 text-xs"
              type="button"
              onClick={openCreateForm}
            >
              <Plus size={15} aria-hidden="true" />
              Set your first budget
            </Button>
          </div>
        </section>
      )}

      <AnimatePresence initial={false}>
        {formOpen && (
          <BudgetFormDialog
            key="budget-form"
            budget={formBudget}
            categories={
              formBudget ? availableCategories : categoriesWithoutBudget
            }
            onClose={() => {
              setFormOpen(false);
              setFormBudget(null);
            }}
            onSave={saveBudget}
          />
        )}
        {budgetToDelete && (
          <ConfirmDialog
            key="remove-budget"
            open
            title="Remove this budget?"
            message={`The monthly limit for ${budgetToDelete.category} will be removed. Your transactions will not be affected.`}
            confirmLabel="Remove budget"
            onConfirm={confirmDeleteBudget}
            onCancel={() => setBudgetToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
