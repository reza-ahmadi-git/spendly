import { ChartNoAxesCombined } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Currency } from "@/shared/types/currency";
import { getMonthLabel } from "@/features/transactions/model/transaction-period";
import { formatMoney } from "@/shared/lib/format-money";
import {
  chartTransition,
  listContainerVariants,
  listItemVariants,
} from "@/shared/lib/motion";
import {
  ChartPlaceholder,
  EmptyChartState,
} from "./report-chart-states";

export function MonthlySpendingChart({
  items,
  isLoading,
  hasExpenses,
  maxMonthlyAmount,
  currency,
  emptyMessage,
}: {
  items: { month: string; amount: number }[];
  isLoading: boolean;
  hasExpenses: boolean;
  maxMonthlyAmount: number;
  currency: Currency;
  emptyMessage: string;
}) {
  return (
    <section
      className="min-w-0 rounded-[24px] border border-border bg-surface p-5 shadow-panel max-[520px]:rounded-[20px] max-[520px]:p-4"
      aria-labelledby="monthly-spending-title"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2
            className="m-0 text-sm font-semibold"
            id="monthly-spending-title"
          >
            Monthly spending
          </h2>
          <p className="mt-1.5 mb-0 text-[11px] text-muted">
            Expense totals by calendar month
          </p>
        </div>
        <ChartNoAxesCombined
          className="size-[18px] text-accent"
          aria-hidden="true"
        />
      </div>
      {isLoading ? (
        <ChartPlaceholder />
      ) : hasExpenses ? (
        <>
          <motion.div
            className="mb-2 flex h-[185px] items-end gap-3 overflow-x-auto border-b border-border px-1 pb-2"
            variants={listContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence initial={false}>
              {items.map(({ month, amount }, index) => (
                <motion.div
                  className="flex h-full min-w-10 flex-col items-center justify-end gap-2"
                  key={month}
                  variants={listItemVariants}
                  custom={index}
                  exit="exit"
                >
                  <span className="whitespace-nowrap text-[9px] text-muted">
                    {formatMoney(amount, currency)}
                  </span>
                  <div className="flex h-[125px] w-full items-end">
                    <motion.div
                      className="w-full min-w-5 rounded-t-lg bg-accent"
                      initial={{ height: 0 }}
                      animate={{
                        height: `${Math.max(3, (amount / maxMonthlyAmount) * 100)}%`,
                      }}
                      transition={chartTransition(index)}
                      title={`${getMonthLabel(month)}: ${formatMoney(amount, currency)}`}
                    />
                  </div>
                  <span className="text-[10px] text-muted">
                    {month.slice(5)}/{month.slice(2, 4)}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          <p className="m-0 text-[10px] text-muted">
            Chart values use the same expense totals as category budgets.
          </p>
        </>
      ) : (
        <EmptyChartState message={emptyMessage} />
      )}
    </section>
  );
}
