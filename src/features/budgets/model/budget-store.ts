import { createStore } from "zustand/vanilla";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { createBudgetsSlice } from "./budget-slice";
import type { Budget, BudgetsStore } from "./types";
import { createLocalStorageAdapter } from "@/shared/lib/local-storage";
import { reportPersistenceError } from "@/shared/lib/persistence-error";

const storageKey = "spendly:budgets";
const storageVersion = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBudget(value: unknown): value is Budget {
  return (
    isRecord(value) &&
    typeof value.category === "string" &&
    value.category.trim().length > 0 &&
    typeof value.limit === "number" &&
    Number.isFinite(value.limit) &&
    value.limit > 0
  );
}

function sanitizeBudgets(value: unknown): Budget[] {
  // Budget restoration accepts only positive finite limits and removes case-insensitive duplicates.
  if (!isRecord(value) || !Array.isArray(value.budgets)) return [];

  const budgets: Budget[] = [];
  for (const candidate of value.budgets) {
    if (!isBudget(candidate)) continue;
    const exists = budgets.some(
      (budget) =>
        budget.category.toLocaleLowerCase() ===
        candidate.category.trim().toLocaleLowerCase(),
    );
    if (!exists) {
      budgets.push({
        category: candidate.category.trim(),
        limit: candidate.limit,
      });
    }
  }
  return budgets;
}

function createBudgetStorage(): StateStorage {
  return createLocalStorageAdapter("budgets");
}

export function createBudgetsStore() {
  return createStore<BudgetsStore>()(
    persist(
      (...args) => ({
        ...createBudgetsSlice(...args),
        hasHydrated: false,
      }),
      {
        name: storageKey,
        version: storageVersion,
        storage: createJSONStorage(createBudgetStorage),
        skipHydration: true,
        partialize: ({ budgets }) => ({ budgets }),
        migrate: (persistedState) => ({
          budgets: sanitizeBudgets(persistedState),
        }),
        merge: (persistedState, currentState) => ({
          ...currentState,
          budgets: sanitizeBudgets(persistedState),
        }),
        onRehydrateStorage: () => (_state, error) => {
          if (error) reportPersistenceError("budgets", "read", error);
        },
      },
    ),
  );
}
