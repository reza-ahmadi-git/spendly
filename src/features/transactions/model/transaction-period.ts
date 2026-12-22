import type { Transaction, TransactionType } from "./types";

export const REPORT_MAX_MONTHS = 24;

function isMonthKey(value: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return false;
  return true;
}

function getMonthIndex(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return year * 12 + month - 1;
}

export function getMonthKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

export function getMonthLabel(monthKey: string) {
  if (!isMonthKey(monthKey)) return "";
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function getRecentMonths(monthKey: string, count: number) {
  if (!isMonthKey(monthKey) || count < 1) return [];
  const currentIndex = getMonthIndex(monthKey);

  return Array.from({ length: count }, (_, index) => {
    const monthIndex = currentIndex - (count - index - 1);
    const monthYear = Math.floor(monthIndex / 12);
    const monthNumber = (monthIndex % 12) + 1;
    const key = `${monthYear}-${String(monthNumber).padStart(2, "0")}`;
    return {
      key,
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(monthYear, monthNumber - 1, 1))),
    };
  });
}

export function getMonthRange(startMonth: string, endMonth: string) {
  if (!isMonthKey(startMonth) || !isMonthKey(endMonth)) return [];

  const startIndex = getMonthIndex(startMonth);
  const endIndex = getMonthIndex(endMonth);
  if (startIndex > endIndex) return [];
  if (endIndex - startIndex + 1 > REPORT_MAX_MONTHS) return [];

  return Array.from({ length: endIndex - startIndex + 1 }, (_, index) => {
    const monthIndex = startIndex + index;
    const year = Math.floor(monthIndex / 12);
    const month = (monthIndex % 12) + 1;
    return `${year}-${String(month).padStart(2, "0")}`;
  });
}

export function isMonthRangeTooLarge(startMonth: string, endMonth: string) {
  if (!isMonthKey(startMonth) || !isMonthKey(endMonth)) return false;
  const length =
    getMonthIndex(endMonth) - getMonthIndex(startMonth) + 1;
  return length > REPORT_MAX_MONTHS;
}

export function getMonthTransactions(
  transactions: Transaction[],
  monthKey: string,
) {
  if (!isMonthKey(monthKey)) return [];
  const [year, month] = monthKey.split("-").map(Number);
  const start = `${monthKey}-01`;
  const finalDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${monthKey}-${String(finalDay).padStart(2, "0")}`;

  return transactions.filter(
    (transaction) => transaction.date >= start && transaction.date <= end,
  );
}

export function getTransactionsForMonths(
  transactions: Transaction[],
  monthKeys: string[],
) {
  const selectedMonths = new Set(monthKeys.filter(isMonthKey));
  return transactions.filter((transaction) =>
    selectedMonths.has(transaction.date.slice(0, 7)),
  );
}

export function getExpenseCategoryTotals(
  transactions: Transaction[],
  monthKeys: string[],
) {
  /** Expense totals are aggregated by normalized category names before sorting, preventing case variants from appearing as separate spending categories. */
  const selectedMonths = new Set(monthKeys.filter(isMonthKey));
  const totals = new Map<string, { category: string; amount: number }>();

  for (const transaction of transactions) {
    if (
      transaction.type !== "expense" ||
      !selectedMonths.has(transaction.date.slice(0, 7))
    ) {
      continue;
    }

    const key = transaction.category.toLocaleLowerCase();
    const current = totals.get(key);
    totals.set(key, {
      category: current?.category ?? transaction.category,
      amount: (current?.amount ?? 0) + transaction.amount,
    });
  }

  return [...totals.values()].sort(
    (first, second) =>
      second.amount - first.amount ||
      first.category.localeCompare(second.category, "en"),
  );
}

export function getMonthlyTransactionTotals(
  transactions: Transaction[],
  monthKeys: string[],
  type: TransactionType,
) {
  const totals = new Map(
    monthKeys.filter(isMonthKey).map((monthKey) => [monthKey, 0]),
  );

  for (const transaction of transactions) {
    if (transaction.type !== type) continue;
    const monthKey = transaction.date.slice(0, 7);
    const current = totals.get(monthKey);
    if (current !== undefined) {
      totals.set(monthKey, current + transaction.amount);
    }
  }

  return [...totals].map(([month, amount]) => ({ month, amount }));
}
