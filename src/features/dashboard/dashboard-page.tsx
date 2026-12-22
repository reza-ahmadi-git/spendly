"use client";

import Link from "next/link";
import {
  CircleDollarSign,
  ArrowUpRight,
  Heart,
  House,
  ShoppingBasket,
  TrainFront,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MonthlyOverviewChart } from "./components/monthly-overview-chart";
import { usePreferencesStore } from "@/providers/theme-provider";
import { formatMoney } from "@/shared/lib/format-money";
import {
  formatBudgetPercentage,
  getBudgetSummaries,
} from "@/features/budgets/model/budget-utils";
import {
  getExpenseCategoryTotals,
  getMonthlyTransactionTotals,
} from "@/features/transactions/model/transaction-period";
import {
  categoryPalette,
  getCategoryColorIndex,
} from "@/shared/lib/category-colors";
import {
  listContainerVariants,
  listItemVariants,
  progressTransition,
} from "@/shared/lib/motion";
import { useBudgetsStore } from "@/features/budgets/providers/budgets-provider";
import { useTransactionsStore } from "@/features/transactions/providers/transactions-provider";
import { useCurrentMonth } from "@/features/budgets/hooks/use-current-month";

export function DashboardPage() {
  const currency = usePreferencesStore((state) => state.currency);
  const transactions = useTransactionsStore((state) => state.transactions);
  const hasTransactionsHydrated = useTransactionsStore(
    (state) => state.hasHydrated,
  );
  const budgets = useBudgetsStore((state) => state.budgets);
  const hasBudgetsHydrated = useBudgetsStore((state) => state.hasHydrated);
  const currentMonth = useCurrentMonth();
  const monthIncome = currentMonth
    ? (getMonthlyTransactionTotals(transactions, [currentMonth], "income")[0]
        ?.amount ?? 0)
    : 0;
  const monthExpenses = currentMonth
    ? (getMonthlyTransactionTotals(transactions, [currentMonth], "expense")[0]
        ?.amount ?? 0)
    : 0;
  const budgetSummaries = currentMonth
    ? getBudgetSummaries(budgets, transactions, currentMonth)
    : [];
  const monthlyBudget = budgetSummaries.reduce(
    (total, summary) => total + summary.budget.limit,
    0,
  );
  const budgetedSpend = budgetSummaries.reduce(
    (total, summary) => total + summary.spent,
    0,
  );
  const budgetUsage =
    monthlyBudget > 0 ? (budgetedSpend / monthlyBudget) * 100 : 0;
  const budgetUsageLabel = formatBudgetPercentage(budgetUsage);
  const isOverBudget = budgetedSpend > monthlyBudget;
  const isNearBudgetLimit =
    monthlyBudget > 0 && budgetedSpend >= monthlyBudget * 0.8;
  const hasHydrated = hasTransactionsHydrated && hasBudgetsHydrated;
  const categoryTotals = currentMonth
    ? getExpenseCategoryTotals(transactions, [currentMonth])
    : [];
  const customCategoryIndexes = new Map(
    categoryTotals
      .map(({ category }) => category)
      .filter(
        (category) =>
          !["rent", "transport", "health", "groceries"].includes(
            category.toLocaleLowerCase(),
          ),
      )
      .map((category, index) => [category.toLocaleLowerCase(), index]),
  );
  const categories = categoryTotals.slice(0, 4).map(({ category, amount }) => {
    const paletteIndex = getCategoryColorIndex(
      category,
      customCategoryIndexes.get(category.toLocaleLowerCase()) ?? 0,
    );

    return {
      name: category,
      amount,
      color: categoryPalette[paletteIndex].card,
    };
  });
  const insightText =
    monthlyBudget === 0
      ? "Set a category budget to see how this month’s spending compares with your limits."
      : `You’ve used ${budgetUsageLabel} of your category budgets this month.`;

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_278px] items-start gap-6 max-[1150px]:grid-cols-[minmax(0,1fr)_240px] max-[1150px]:gap-4 max-[920px]:grid-cols-1">
      <div className="min-w-0">
        <div className="mb-[25px] mt-[5px] flex items-end justify-between gap-4 max-[680px]:mb-[19px] max-[680px]:items-start">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
              Your money, at a glance
            </p>
            <h1 className="m-0 text-[clamp(25px,3vw,34px)] leading-[1.12] font-semibold tracking-[-0.055em] max-[680px]:text-[27px]">
              Welcome back.
            </h1>
            <p className="mt-[9px] text-[13px] leading-relaxed text-muted">
              A little clarity can make a big difference.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-1.5 text-[11px] text-muted no-underline hover:text-foreground"
            href="/reports"
          >
            View insights <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="mb-[18px] grid grid-cols-2 gap-[18px] max-[680px]:mb-3 max-[680px]:grid-cols-1 max-[680px]:gap-3">
          <section
            className="min-h-[194px] min-w-0 rounded-[25px] border border-border bg-surface p-5 shadow-panel max-[1150px]:p-[17px] max-[680px]:min-h-[174px]"
            aria-labelledby="insights-title"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                className="m-0 text-[13px] font-semibold tracking-[-0.02em]"
                id="insights-title"
              >
                Monthly insights
              </h2>
              <Link
                className="text-[11px] text-muted no-underline hover:text-foreground"
                href="/reports"
              >
                Explore
              </Link>
            </div>
            <div className="flex items-center gap-[18px] pt-[18px] max-[1150px]:gap-3">
              <div
                className="relative grid size-[104px] shrink-0 place-items-center max-[1150px]:size-[86px]"
                role="img"
                aria-label={
                  monthlyBudget > 0
                    ? `${budgetUsageLabel} of category budgets used this month`
                    : "No category budgets set"
                }
              >
                <svg
                  className="absolute inset-0 size-full -rotate-90"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="var(--raised)"
                    strokeWidth="14"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#c792ed"
                    strokeLinecap="round"
                    strokeWidth="14"
                    pathLength={1}
                    initial={{ pathLength: 0 }}
                    animate={{
                      pathLength:
                        monthlyBudget > 0
                          ? Math.min(100, Math.max(0, budgetUsage)) / 100
                          : 0,
                    }}
                    transition={progressTransition}
                  />
                </svg>
                <span className="z-[1] text-xs font-bold">
                  {hasHydrated ? (monthlyBudget > 0 ? budgetUsageLabel : "—") : "…"}
                </span>
              </div>
              <p className="m-0 max-w-[180px] text-[13px] leading-[1.55] font-medium text-subtle">
                {hasHydrated
                  ? insightText
                  : "Loading this month’s budget progress…"}
              </p>
            </div>
          </section>

          <section
            className="relative min-h-[194px] min-w-0 overflow-hidden rounded-[25px] border border-border bg-surface p-5 shadow-panel max-[1150px]:p-[17px] max-[680px]:min-h-[174px]"
            aria-labelledby="balance-title"
          >
            <span
              className="pointer-events-none absolute top-6 -right-[72px] size-[182px] rounded-full border border-[var(--net-orbit-border)] shadow-[var(--net-orbit-shadow)] after:absolute after:inset-[-27px] after:rounded-full after:border after:border-[var(--net-orbit-inner-border)] after:content-['']"
              aria-hidden="true"
            />
            <div className="relative z-[1] flex items-center justify-between gap-3">
              <h2
                className="m-0 text-[13px] font-semibold tracking-[-0.02em]"
                id="balance-title"
              >
                Monthly net
              </h2>
            </div>
            <p className="relative z-[1] my-[17px] mb-6 max-w-full truncate text-[clamp(25px,3vw,32px)] font-bold tracking-[-0.06em] tabular-nums">
              {hasHydrated
                ? formatMoney(monthIncome - monthExpenses, currency)
                : "—"}
            </p>
            <div className="relative z-[1] flex min-w-0 gap-4">
              <span className="grid min-w-0 flex-1 gap-1 text-[10px] text-muted">
                Income this month
                <strong className="block max-w-full truncate text-xs font-semibold tabular-nums text-success">
                  {hasHydrated ? `+${formatMoney(monthIncome, currency)}` : "—"}
                </strong>
              </span>
              <span className="grid min-w-0 flex-1 gap-1 text-[10px] text-muted">
                Expenses this month
                <strong className="block max-w-full truncate text-xs font-semibold tabular-nums text-danger">
                  {hasHydrated ? `−${formatMoney(monthExpenses, currency)}` : "—"}
                </strong>
              </span>
            </div>
          </section>
        </div>

        <section aria-labelledby="category-title">
          <div className="my-[27px] mb-[13px] flex items-center justify-between gap-[14px]">
            <h2
              className="m-0 text-[13px] font-semibold tracking-[-0.02em]"
              id="category-title"
            >
              Spending categories
            </h2>
            <Link
              className="inline-flex items-center gap-1.5 text-[11px] text-muted no-underline hover:text-foreground"
              href="/budgets"
            >
              Manage budgets <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <motion.div
            className="mb-5 grid grid-cols-4 gap-[13px] max-[1150px]:gap-[9px] max-[680px]:mb-[15px] max-[680px]:grid-cols-2 max-[680px]:gap-2.5"
            variants={listContainerVariants}
            initial="hidden"
            animate="visible"
          >
            {categories.length > 0 ? (
              <AnimatePresence initial={false}>
                {categories.map((category, index) => {
                  const normalized = category.name.toLocaleLowerCase();
                  const Icon =
                    normalized === "rent"
                      ? House
                      : normalized === "transport"
                        ? TrainFront
                        : normalized === "health"
                          ? Heart
                          : normalized === "groceries"
                            ? ShoppingBasket
                            : CircleDollarSign;

                  return (
                    <motion.article
                      className={`min-h-[119px] min-w-0 overflow-hidden rounded-[23px] px-4 py-[15px] pb-[13px] max-[1150px]:px-3 max-[680px]:min-h-[115px] max-[680px]:p-[13px] ${category.color}`}
                      key={category.name}
                      layout="position"
                      variants={listItemVariants}
                      custom={index}
                      exit="exit"
                    >
                      <span className="grid size-[29px] place-items-center rounded-full bg-black/10">
                        <Icon size={16} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <strong className="mt-[11px] mb-0.5 block max-w-full truncate text-[clamp(15px,1.65vw,19px)] font-bold tracking-[-0.045em] tabular-nums">
                        {hasHydrated
                          ? formatMoney(category.amount, currency)
                          : "—"}
                      </strong>
                      <span className="block text-[11px] font-medium capitalize">
                        {category.name}
                      </span>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            ) : (
              <p className="col-span-full m-0 rounded-[20px] border border-dashed border-border px-4 py-6 text-center text-xs text-muted">
                No expenses recorded this month yet.
              </p>
            )}
          </motion.div>
        </section>

        <MonthlyOverviewChart />
      </div>

      <aside
        className="grid gap-[18px] pt-1"
        aria-label="Budget summary"
      >
        <section
          className="min-w-0 rounded-[25px] border border-border bg-surface p-5 shadow-panel max-[680px]:rounded-[21px] max-[680px]:p-4"
          aria-labelledby="budget-title"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              className="m-0 text-[13px] font-semibold tracking-[-0.02em]"
              id="budget-title"
            >
              Monthly budget
            </h2>
            <Link
              className="text-[11px] text-muted no-underline hover:text-foreground"
              href="/budgets"
            >
              Details
            </Link>
          </div>
          {monthlyBudget > 0 ? (
            <>
              <div className="mt-[19px] mb-3 flex justify-between gap-2 text-[11px] text-muted">
                <span>Budgeted categories used</span>
                <strong className="text-xs text-foreground">
                  {hasHydrated ? budgetUsageLabel : "…"}
                </strong>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-raised"
                role="progressbar"
                aria-label="Monthly category budget usage"
                aria-valuenow={Math.min(100, budgetUsage)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <motion.div
                  className={`h-full rounded-full ${
                    isOverBudget
                      ? "bg-danger"
                      : isNearBudgetLimit
                        ? "bg-[#e2a72f]"
                        : "bg-gradient-to-r from-[#c994ed] to-[#86dfdf]"
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, budgetUsage)}%` }}
                  transition={progressTransition}
                />
              </div>
              <p className="mt-3 mb-0 text-[10px] leading-normal text-muted">
                {isOverBudget
                  ? `Over budget by ${formatMoney(
                      budgetedSpend - monthlyBudget,
                      currency,
                    )}.`
                  : isNearBudgetLimit
                    ? `${formatMoney(
                        Math.max(0, monthlyBudget - budgetedSpend),
                        currency,
                      )} remaining. You’re close to your limits.`
                    : budgetedSpend === monthlyBudget
                      ? "At the budget limit."
                    : `${formatMoney(
                        Math.max(0, monthlyBudget - budgetedSpend),
                        currency,
                      )} remaining across budgeted categories.`}
              </p>
            </>
          ) : (
            <p className="mt-5 mb-0 text-[11px] leading-relaxed text-muted">
              {hasHydrated
                ? "No category budgets yet. Set limits to track your monthly spending."
                : "Loading your monthly budget…"}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
