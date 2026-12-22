import type { BudgetsSliceCreator } from "./types";

export const createBudgetsSlice: BudgetsSliceCreator = (set) => ({
  budgets: [],
  setBudget: (category, limit) => {
    const trimmedCategory = category.trim();
    if (!trimmedCategory || !Number.isFinite(limit) || limit <= 0) return;

    set((state) => {
      const existing = state.budgets.find(
        (budget) =>
          budget.category.toLocaleLowerCase() ===
          trimmedCategory.toLocaleLowerCase(),
      );

      return {
        budgets: existing
          ? state.budgets.map((budget) =>
              budget === existing
                ? { category: trimmedCategory, limit }
                : budget,
            )
          : [...state.budgets, { category: trimmedCategory, limit }],
      };
    });
  },
  deleteBudget: (category) => {
    set((state) => ({
      budgets: state.budgets.filter(
        (budget) =>
          budget.category.toLocaleLowerCase() !== category.toLocaleLowerCase(),
      ),
    }));
  },
  replaceBudgets: (budgets) => {
    set({ budgets });
  },
});
