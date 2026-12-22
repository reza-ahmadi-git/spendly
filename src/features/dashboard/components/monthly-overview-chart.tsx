"use client";

import { motion } from "motion/react";
import { usePreferencesStore } from "@/providers/theme-provider";
import { useTransactionsStore } from "@/features/transactions/providers/transactions-provider";
import { useCurrentMonth } from "@/features/budgets/hooks/use-current-month";
import {
  getMonthlyTransactionTotals,
  getRecentMonths,
} from "@/features/transactions/model/transaction-period";
import { chartTransition } from "@/shared/lib/motion";

const chartWidth = 640;
const chartHeight = 250;
const chartTop = 22;
const chartBottom = 207;
const chartLeft = 54;
const chartRight = 620;

export function MonthlyOverviewChart() {
  const currency = usePreferencesStore((state) => state.currency);
  const transactions = useTransactionsStore((state) => state.transactions);
  const hasHydrated = useTransactionsStore((state) => state.hasHydrated);
  const currentMonth = useCurrentMonth();
  const recentMonths = currentMonth
    ? getRecentMonths(currentMonth, 6)
    : Array.from({ length: 6 }, (_, index) => ({
        key: `placeholder-${index}`,
        label: "",
      }));
  const monthKeys = recentMonths
    .filter(({ key }) => !key.startsWith("placeholder-"))
    .map(({ key }) => key);
  const incomeByMonth = new Map(
    getMonthlyTransactionTotals(transactions, monthKeys, "income").map(
      ({ month, amount }) => [month, amount],
    ),
  );
  const expensesByMonth = new Map(
    getMonthlyTransactionTotals(transactions, monthKeys, "expense").map(
      ({ month, amount }) => [month, amount],
    ),
  );
  const chartData = recentMonths.map(({ key, label }) => ({
    key,
    month: label,
    income: incomeByMonth.get(key) ?? 0,
    expenses: expensesByMonth.get(key) ?? 0,
  }));
  const chartMaximum =
    Math.max(
      1000,
      ...chartData.flatMap(({ income, expenses }) => [income, expenses]),
    ) * 1.15;
  const chartX = (index: number) =>
    chartLeft + (index * (chartRight - chartLeft)) / (chartData.length - 1);
  const chartY = (value: number) =>
    chartBottom - (value / chartMaximum) * (chartBottom - chartTop);
  const incomeLine = chartData
    .map(
      (item, index) =>
        `${index === 0 ? "M" : "L"} ${chartX(index)} ${chartY(item.income)}`,
    )
    .join(" ");
  const axisLabels = [0, 0.25, 0.5, 0.75, 1].map((fraction) =>
    Math.round((chartMaximum * fraction) / 100) * 100,
  );

  return (
    <section
      className="min-w-0 rounded-[25px] border border-border bg-surface p-5 shadow-panel max-[680px]:rounded-[21px] max-[680px]:p-4"
      aria-labelledby="overview-title"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 text-[13px] font-semibold tracking-[-0.02em]" id="overview-title">
          Overview
        </h2>
        <div className="flex items-center gap-4 text-[10px] text-muted max-[680px]:gap-[9px] max-[680px]:text-[9px]" aria-label="Chart legend">
          {!hasHydrated && <span className="mr-1 text-[10px] text-muted">Loading…</span>}
          <span className="inline-flex items-center gap-1.5">
            <span className="size-[9px] rounded-full bg-[#42dca3]" aria-hidden="true" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-[9px] rounded-full bg-[#c792ed]" aria-hidden="true" />
            Expenses
          </span>
        </div>
      </div>
      <div className="w-full overflow-x-auto pt-[13px]">
        <svg className="block h-auto min-w-[470px] w-full overflow-visible" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label={`Monthly income and expense overview in ${currency}`}>
          <defs>
            <linearGradient id="income-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#43d5a0" stopOpacity=".17" />
              <stop offset="100%" stopColor="#43d5a0" stopOpacity="0" />
            </linearGradient>
          </defs>
          {axisLabels.map((value) => {
            const y = chartY(value);
            return (
              <g key={value}>
                <line x1={chartLeft} x2={chartRight} y1={y} y2={y} stroke="var(--border-color)" strokeDasharray="3 5" />
                <text x="0" y={y + 3} fill="var(--muted)" fontFamily="inherit" fontSize="10">
                  {value === 0
                    ? currency === "USD" ? "$0" : "0"
                    : currency === "USD"
                      ? `$${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value)}`
                      : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value)}
                </text>
              </g>
            );
          })}
          {chartData.map((item, index) => {
            const center = chartX(index);
            const incomeY = chartY(item.income);
            const expenseY = chartY(item.expenses);
            return (
              <g key={item.key}>
                <motion.rect x={center - 17} initial={{ y: chartBottom, height: 0, opacity: 0 }} animate={{ y: incomeY, height: chartBottom - incomeY, opacity: 0.55 }} width="22" rx="9" fill="#61dfad" transition={chartTransition(index)} />
                <motion.rect x={center + 8} initial={{ y: chartBottom, height: 0, opacity: 0 }} animate={{ y: expenseY, height: chartBottom - expenseY, opacity: 0.66 }} width="22" rx="9" fill="#c996ea" transition={chartTransition(index)} />
                <text x={center + 7} y="231" fill="var(--subtle)" fontFamily="inherit" fontSize="10" textAnchor="middle">
                  {item.month}
                </text>
              </g>
            );
          })}
          <motion.path d={`${incomeLine} L ${chartRight} ${chartBottom} L ${chartLeft} ${chartBottom} Z`} fill="url(#income-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, delay: 0.18 }} />
          <motion.path d={incomeLine} fill="none" stroke="#43d5a0" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.65, ease: "easeOut" }} />
          {chartData.map((item, index) => (
            <motion.circle key={item.key} cx={chartX(index)} cy={chartY(item.income)} r="6" fill="#50dda9" stroke="var(--surface)" strokeWidth="4" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={chartTransition(index)} />
          ))}
        </svg>
      </div>
    </section>
  );
}
