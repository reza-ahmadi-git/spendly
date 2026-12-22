import { PieChart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Currency } from "@/shared/types/currency";
import { formatBudgetPercentage } from "@/features/budgets/model/budget-utils";
import { formatMoney } from "@/shared/lib/format-money";
import {
  categoryPalette,
  getCategoryColorIndex,
} from "@/shared/lib/category-colors";
import {
  listContainerVariants,
  listItemVariants,
  progressTransition,
} from "@/shared/lib/motion";
import {
  ChartPlaceholder,
  EmptyChartState,
} from "./report-chart-states";

export function CategorySpendingChart({
  items,
  isLoading,
  currency,
  periodLabel,
}: {
  items: { category: string; amount: number; percentage: number }[];
  isLoading: boolean;
  currency: Currency;
  periodLabel: string;
}) {
  return (
    <section
      className="min-w-0 rounded-[24px] border border-border bg-surface p-5 shadow-panel max-[520px]:rounded-[20px] max-[520px]:p-4"
      aria-labelledby="category-spending-title"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2
            className="m-0 text-sm font-semibold"
            id="category-spending-title"
          >
            Spending by category
          </h2>
          <p className="mt-1.5 mb-0 text-[11px] text-muted">{periodLabel}</p>
        </div>
        <PieChart className="size-[18px] text-accent" aria-hidden="true" />
      </div>
      {isLoading ? (
        <ChartPlaceholder />
      ) : items.length > 0 ? (
        <motion.div
          className="space-y-4"
          variants={listContainerVariants}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence initial={false}>
            {items.map(({ category, amount, percentage }, index) => {
              const palette =
                categoryPalette[getCategoryColorIndex(category, index)];
              return (
                <motion.div
                  className="min-w-0"
                  key={category}
                  layout="position"
                  variants={listItemVariants}
                  custom={index}
                  exit="exit"
                >
                  <div className="mb-1.5 flex min-w-0 items-center justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate font-medium">
                      {category}
                    </span>
                    <span className="min-w-0 max-w-[65%] shrink-0 text-right text-muted">
                      <span
                        className="block truncate tabular-nums"
                        title={formatMoney(amount, currency)}
                      >
                        {formatMoney(amount, currency)}
                      </span>
                      <span className="block text-[10px]">
                        {formatBudgetPercentage(percentage)} of budget
                      </span>
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-raised"
                    role="progressbar"
                    aria-label={`${category} budget usage`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(100, Math.round(percentage))}
                  >
                    <motion.div
                      className={`h-full rounded-full ${palette.bar}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, percentage)}%` }}
                      transition={progressTransition}
                    />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyChartState message="Set a category budget to see how its spending compares with your limit." />
      )}
    </section>
  );
}
