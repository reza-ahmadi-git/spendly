import { createStore } from "zustand/vanilla";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import {
  createTransactionsSlice,
  defaultCategories,
  defaultIncomeCategories,
} from "./transaction-slice";
import type {
  Transaction,
  TransactionsStore,
} from "./types";
import { createLocalStorageAdapter } from "@/shared/lib/local-storage";
import { reportPersistenceError } from "@/shared/lib/persistence-error";

const storageKey = "spendly:transactions";
const storageVersion = 3;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.type === "income" || value.type === "expense") &&
    typeof value.description === "string" &&
    value.description.length <= 80 &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.category === "string" &&
    value.category.trim().length > 0 &&
    isValidDate(value.date)
  );
}

function sanitizeTransactions(value: unknown): Pick<
  TransactionsStore,
  "transactions" | "categories" | "incomeCategories"
> {
  // The migration deliberately separates expense and income category usage because category removal must not silently alter unrelated transactions.
  const persisted = isRecord(value) ? value : {};
  const transactions = Array.isArray(persisted.transactions)
    ? persisted.transactions.filter(isTransaction)
    : [];
  const savedCategories = Array.isArray(persisted.categories)
    ? persisted.categories.filter(
        (category): category is string =>
          typeof category === "string" && category.trim().length > 0,
      )
    : defaultCategories;
  const incomeUsed = new Set(
    transactions
      .filter(({ type }) => type === "income")
      .map(({ category }) => category.toLocaleLowerCase()),
  );
  const expenseUsed = new Set(
    transactions
      .filter(({ type }) => type === "expense")
      .map(({ category }) => category.toLocaleLowerCase()),
  );
  const migratedIncomeCategories = Array.isArray(persisted.incomeCategories)
    ? persisted.incomeCategories.filter(
        (category): category is string =>
          typeof category === "string" && category.trim().length > 0,
      )
    : [
        ...defaultIncomeCategories,
        ...transactions
          .filter(
            ({ type, category }) =>
              type === "income" &&
              !defaultCategories.some(
                (defaultCategory) =>
                  defaultCategory.toLocaleLowerCase() ===
                  category.toLocaleLowerCase(),
              ),
          )
          .map(({ category }) => category),
      ];
  const incomeCategories = migratedIncomeCategories.reduce<string[]>(
    (result, category) => {
      const trimmed = category.trim();
      if (
        !result.some(
          (current) =>
            current.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
        )
      ) {
        result.push(trimmed);
      }
      return result;
    },
    [],
  );
  const categories = savedCategories.reduce<string[]>((result, category) => {
    const trimmed = category.trim();
    const key = trimmed.toLocaleLowerCase();
    if (
      !defaultCategories.some(
        (defaultCategory) =>
          defaultCategory.toLocaleLowerCase() === key,
      ) &&
      incomeUsed.has(key) &&
      !expenseUsed.has(key)
    ) {
      return result;
    }
    if (
      !result.some(
        (current) => current.toLocaleLowerCase() === key,
      )
    ) {
      result.push(trimmed);
    }
    return result;
  }, []);

  if (!Array.isArray(persisted.categories)) {
    return {
      transactions,
      categories: [...defaultCategories],
      incomeCategories,
    };
  }

  return { transactions, categories, incomeCategories };
}

function createTransactionStorage(): StateStorage {
  return createLocalStorageAdapter("transactions");
}

export function createTransactionsStore() {
  return createStore<TransactionsStore>()(
    persist(
      (...args) => ({
        ...createTransactionsSlice(...args),
        hasHydrated: false,
        setHasHydrated: (hasHydrated) => args[0]({ hasHydrated }),
      }),
      {
        name: storageKey,
        version: storageVersion,
        storage: createJSONStorage(createTransactionStorage),
        skipHydration: true,
        partialize: ({ transactions, categories, incomeCategories }) => ({
          transactions,
          categories,
          incomeCategories,
        }),
        migrate: (persistedState) => sanitizeTransactions(persistedState),
        merge: (persistedState, currentState) => ({
          ...currentState,
          ...sanitizeTransactions(persistedState),
        }),
        onRehydrateStorage: () => (_state, error) => {
          if (error) reportPersistenceError("transactions", "read", error);
        },
      },
    ),
  );
}
