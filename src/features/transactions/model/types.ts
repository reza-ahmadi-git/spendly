import type { StateCreator } from "zustand";

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  category: string;
  date: string;
};

export type TransactionInput = Omit<Transaction, "id">;

export type TransactionsSlice = {
  transactions: Transaction[];
  categories: string[];
  incomeCategories: string[];
  addTransaction: (transaction: TransactionInput) => void;
  updateTransaction: (id: string, transaction: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (type: TransactionType, category: string) => void;
  removeCategory: (type: TransactionType, category: string) => void;
  replaceTransactions: (
    transactions: Transaction[],
    categories: string[],
    incomeCategories: string[],
  ) => void;
};

export type TransactionsStore = TransactionsSlice & {
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
};

export type TransactionsSliceCreator = StateCreator<
  TransactionsStore,
  [],
  [],
  TransactionsSlice
>;
