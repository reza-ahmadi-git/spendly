import type { Currency } from "@/shared/types/currency";
import type { Transaction } from "@/features/transactions/model/types";

function csvCell(value: string, userText = false) {
  const safeValue =
    userText && /^[=+\-@]/.test(value.trimStart()) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function exportTransactionsCsv(
  transactions: Transaction[],
  currency: Currency,
  startMonth: string,
  endMonth: string,
) {
  const headers = [
    "Date",
    "Type",
    "Category",
    "Description",
    "Amount",
    "Currency",
  ];
  const rows = transactions.map((transaction) => [
    transaction.date,
    transaction.type === "income" ? "Income" : "Expense",
    transaction.category,
    transaction.description,
    String(transaction.amount),
    currency,
  ]);
  const content = `\uFEFF${[headers, ...rows]
    .map((row) =>
      row
        .map((value, index) =>
          csvCell(value, index === 2 || index === 3),
        )
        .join(","),
    )
    .join("\r\n")}`;
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `spendly-transactions-${startMonth}-to-${endMonth}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
