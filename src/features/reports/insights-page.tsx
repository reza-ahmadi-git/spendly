"use client";

import {
  ChartNoAxesCombined,
  ChevronDown,
  CircleDollarSign,
  Download,
  PieChart,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";
import { usePreferencesStore } from "@/providers/theme-provider";
import { useBudgetsStore } from "@/features/budgets/providers/budgets-provider";
import { useCurrentMonth } from "@/features/budgets/hooks/use-current-month";
import { useTransactionsStore } from "@/features/transactions/providers/transactions-provider";
import {
  getExpenseCategoryTotals,
  isMonthRangeTooLarge,
  REPORT_MAX_MONTHS,
  getMonthLabel,
  getMonthRange,
  getMonthlyTransactionTotals,
  getTransactionsForMonths,
} from "@/features/transactions/model/transaction-period";
import { Button } from "@/shared/components/ui/button";
import { AnimatedAlert } from "@/shared/components/ui/animated-alert";
import { formatMoney } from "@/shared/lib/format-money";
import { exportTransactionsCsv } from "./lib/csv-export";
import { SummaryCard } from "./components/report-summary-card";
import { CategorySpendingChart } from "./components/category-spending-chart";
import { MonthlySpendingChart } from "./components/monthly-spending-chart";

const fieldClasses =
  "mt-1.5 min-h-10 w-full rounded-xl border border-border bg-raised px-3 text-xs text-foreground outline-none focus:border-accent";

export function InsightsPage() {
  const transactions = useTransactionsStore((state) => state.transactions);
  const hasHydrated = useTransactionsStore((state) => state.hasHydrated);
  const budgets = useBudgetsStore((state) => state.budgets);
  const budgetsHydrated = useBudgetsStore((state) => state.hasHydrated);
  const expenseCategories = useTransactionsStore((state) => state.categories);
  const currency = usePreferencesStore((state) => state.currency);
  const setCurrency = usePreferencesStore((state) => state.setCurrency);
  const currentMonth = useCurrentMonth();
  const defaultRange = currentMonth;
  const [startMonth, setStartMonth] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const rangeStart = startMonth || defaultRange;
  const rangeEnd = endMonth || defaultRange;
  const monthKeys = useMemo(
    () => getMonthRange(rangeStart, rangeEnd),
    [rangeEnd, rangeStart],
  );
  const rangeIsTooLarge = isMonthRangeTooLarge(rangeStart, rangeEnd);
  const categoryTotals = useMemo(
    () => getExpenseCategoryTotals(transactions, monthKeys),
    [monthKeys, transactions],
  );
  const budgetedCategoryTotals = useMemo(
    () =>
      budgets
        .filter((budget) =>
          expenseCategories.some(
            (category) =>
              category.toLocaleLowerCase() ===
              budget.category.toLocaleLowerCase(),
          ),
        )
        .map((budget) => {
          const spent =
            categoryTotals.find(
              ({ category }) =>
                category.toLocaleLowerCase() ===
                budget.category.toLocaleLowerCase(),
            )?.amount ?? 0;
          // A monthly limit represents one period, so the selected range multiplies it consistently across all included months.
          const budgetForPeriod = budget.limit * monthKeys.length;
          return {
            category: budget.category,
            amount: spent,
            percentage:
              budgetForPeriod > 0 ? (spent / budgetForPeriod) * 100 : 0,
          };
        }),
    [budgets, categoryTotals, expenseCategories, monthKeys.length],
  );
  const monthlyTotals = useMemo(
    () =>
      getMonthlyTransactionTotals(transactions, monthKeys, "expense"),
    [monthKeys, transactions],
  );
  const rangeTransactions = useMemo(
    () =>
      getTransactionsForMonths(transactions, monthKeys).sort(
        (first, second) =>
          first.date.localeCompare(second.date) ||
          first.category.localeCompare(second.category, "en") ||
          first.description.localeCompare(second.description, "en") ||
          first.id.localeCompare(second.id),
      ),
    [monthKeys, transactions],
  );
  const totalExpenses = categoryTotals.reduce(
    (total, category) => total + category.amount,
    0,
  );
  const monthlyAverage =
    monthKeys.length > 0 ? totalExpenses / monthKeys.length : 0;
  const maxMonthlyAmount = Math.max(
    1,
    ...monthlyTotals.map(({ amount }) => amount),
  );
  const hasValidRange = monthKeys.length > 0 && !rangeIsTooLarge;

  function downloadCsv() {
    if (!hasValidRange || rangeTransactions.length === 0) return;
    exportTransactionsCsv(
      rangeTransactions,
      currency,
      rangeStart,
      rangeEnd,
    );
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-7 mt-1 flex items-end justify-between gap-4 max-[680px]:mb-5 max-[680px]:items-start">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
            Make your money make sense
          </p>
          <h1 className="m-0 text-[clamp(25px,3vw,34px)] leading-[1.12] font-semibold tracking-[-0.055em] max-[680px]:text-[27px]">
            Insights
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            Explore your spending patterns and take your data with you.
          </p>
        </div>
        <Button
          className="min-h-11 shrink-0 px-4 text-sm shadow-sm hover:-translate-y-px max-[520px]:size-11 max-[520px]:px-0"
          type="button"
          onClick={downloadCsv}
          disabled={!hasHydrated || !hasValidRange || rangeTransactions.length === 0}
        >
          <Download size={16} aria-hidden="true" />
          <span className="max-[520px]:sr-only">Export CSV</span>
        </Button>
      </div>

      <section
        className="mb-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(150px,0.7fr)] gap-3 rounded-[22px] border border-border bg-surface p-4 shadow-panel max-[760px]:grid-cols-2 max-[520px]:grid-cols-1"
        aria-label="Insight filters"
      >
        <label className="block text-[11px] font-medium text-muted">
          From month
          <input
            className={fieldClasses}
            type="month"
            value={rangeStart}
            onChange={(event) => setStartMonth(event.currentTarget.value)}
            aria-label="Start month"
          />
        </label>
        <label className="block text-[11px] font-medium text-muted">
          Through month
          <input
            className={fieldClasses}
            type="month"
            value={rangeEnd}
            onChange={(event) => setEndMonth(event.currentTarget.value)}
            aria-label="End month"
          />
        </label>
        <label className="block text-[11px] font-medium text-muted">
          Display currency
          <span className="relative block">
            <CircleDollarSign
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <select
              className={`${fieldClasses} appearance-none pl-9 pr-9`}
              value={currency}
              onChange={(event) => {
                if (
                  event.currentTarget.value === "USD" ||
                  event.currentTarget.value === "TOMAN"
                ) {
                  setCurrency(event.currentTarget.value);
                }
              }}
            >
              <option value="USD">US Dollar (USD)</option>
              <option value="TOMAN">Toman</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </span>
        </label>
      </section>

      {!hasValidRange ? (
        <AnimatedAlert
          className="mb-5 rounded-2xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger"
          message={
            rangeIsTooLarge
              ? `Reports support at most ${REPORT_MAX_MONTHS} months. Choose a shorter range.`
              : "Choose a valid range where the start month is not after the end month."
          }
        />
      ) : (
        <div className="mb-5 grid grid-cols-3 gap-3 max-[680px]:grid-cols-1">
          <SummaryCard
            label={`Total expenses · ${getMonthLabel(rangeStart)} – ${getMonthLabel(rangeEnd)}`}
            value={
              hasHydrated ? formatMoney(totalExpenses, currency) : "Loading…"
            }
            Icon={TrendingDown}
          />
          <SummaryCard
            label="Monthly average"
            value={
              hasHydrated ? formatMoney(monthlyAverage, currency) : "Loading…"
            }
            Icon={ChartNoAxesCombined}
          />
          <SummaryCard
            label="Budgeted categories"
            value={hasHydrated && budgetsHydrated ? String(budgetedCategoryTotals.length) : "—"}
            Icon={PieChart}
          />
        </div>
      )}

      {hasValidRange && (
        <div className="grid grid-cols-2 gap-4 max-[820px]:grid-cols-1">
          <CategorySpendingChart
            items={budgetedCategoryTotals}
            isLoading={!hasHydrated || !budgetsHydrated}
            currency={currency}
            periodLabel={`${getMonthLabel(rangeStart)} – ${getMonthLabel(rangeEnd)}`}
          />
          <MonthlySpendingChart
            items={monthlyTotals}
            isLoading={!hasHydrated}
            hasExpenses={totalExpenses > 0}
            maxMonthlyAmount={maxMonthlyAmount}
            currency={currency}
            emptyMessage={`No expenses found from ${getMonthLabel(rangeStart)} through ${getMonthLabel(rangeEnd)}.`}
          />
        </div>
      )}

      <section className="mt-4 rounded-[20px] border border-border bg-raised/60 px-4 py-3.5">
        <p className="m-0 text-xs font-medium">CSV export</p>
        <p className="mt-1 mb-0 text-[11px] leading-relaxed text-muted">
          The export includes all income and expense transactions in the
          selected months, with stable columns and spreadsheet-friendly UTF-8
          encoding.
        </p>
      </section>
    </div>
  );
}

