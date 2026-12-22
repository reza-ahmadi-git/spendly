import type { Transaction } from "@/features/transactions/model/types";
import { getExpenseCategoryTotals } from "@/features/transactions/model/transaction-period";
import type { Budget } from "./types";

export type BudgetSummary = {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
};

export function formatBudgetPercentage(percentage: number) {
  // Saturating the label at 100% preserves a clear status without producing misleadingly large percentages for extreme spending.
  if (Number.isNaN(percentage)) {
    return "—";
  }

  if (percentage >= 100) {
    return percentage === 100 ? "100%" : "100%+";
  }

  return `${Math.max(0, Math.round(percentage))}%`;
}

export function getBudgetSummaries(
  budgets: Budget[],
  transactions: Transaction[],
  monthKey: string,
): BudgetSummary[] {
  const categoryTotals = new Map(
    getExpenseCategoryTotals(transactions, [monthKey]).map(
      ({ category, amount }) => [category.toLocaleLowerCase(), amount],
    ),
  );

  return budgets.map((budget) => {
    const spent = categoryTotals.get(budget.category.toLocaleLowerCase()) ?? 0;

    return {
      budget,
      spent,
      remaining: Math.max(0, budget.limit - spent),
      percentage: (spent / budget.limit) * 100,
    };
  });
}
