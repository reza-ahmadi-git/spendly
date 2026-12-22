import type { StateCreator } from "zustand";

export type Budget = {
  category: string;
  limit: number;
};

export type BudgetsSlice = {
  budgets: Budget[];
  setBudget: (category: string, limit: number) => void;
  deleteBudget: (category: string) => void;
  replaceBudgets: (budgets: Budget[]) => void;
};

export type BudgetsStore = BudgetsSlice & {
  hasHydrated: boolean;
};

export type BudgetsSliceCreator = StateCreator<
  BudgetsStore,
  [],
  [],
  BudgetsSlice
>;
