import type { Transaction, TransactionType } from "./types";

export type TransactionFilters = {
  search: string;
  type: "all" | TransactionType;
  category: string;
  fromDate: string;
  toDate: string;
};

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
) {
  const query = filters.search.trim().toLocaleLowerCase();

  return transactions
    .filter((transaction) => {
      if (filters.type !== "all" && transaction.type !== filters.type) {
        return false;
      }
      if (
        filters.category !== "" &&
        transaction.category !== filters.category
      ) {
        return false;
      }
      if (filters.fromDate && transaction.date < filters.fromDate) {
        return false;
      }
      if (filters.toDate && transaction.date > filters.toDate) {
        return false;
      }
      return (
        !query ||
        transaction.description.toLocaleLowerCase().includes(query) ||
        transaction.category.toLocaleLowerCase().includes(query)
      );
    })
    .sort((first, second) => second.date.localeCompare(first.date));
}
