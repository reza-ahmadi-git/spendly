import type {
  TransactionInput,
  TransactionsSliceCreator,
} from "./types";

export const defaultCategories = [
  "Rent",
  "Transport",
  "Health",
  "Groceries",
];

export const defaultIncomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Gift",
  "Other Income",
];

export const createTransactionsSlice: TransactionsSliceCreator = (set) => ({
  transactions: [],
  categories: defaultCategories,
  incomeCategories: defaultIncomeCategories,
  addTransaction: (transaction: TransactionInput) => {
    set((state) => ({
      transactions: [
        { ...transaction, id: crypto.randomUUID() },
        ...state.transactions,
      ],
    }));
  },
  updateTransaction: (id: string, transaction: TransactionInput) => {
    set((state) => ({
      transactions: state.transactions.map((current) =>
        current.id === id ? { ...transaction, id } : current,
      ),
    }));
  },
  deleteTransaction: (id: string) => {
    set((state) => ({
      transactions: state.transactions.filter(
        (transaction) => transaction.id !== id,
      ),
    }));
  },
  addCategory: (type, category) => {
    const trimmed = category.trim();
    if (!trimmed) return;

    set((state) => {
      // Category names are compared case-insensitively so restore and in-app additions cannot create near-duplicates.
      const categories =
        type === "income" ? state.incomeCategories : state.categories;
      if (
        categories.some(
          (current) =>
            current.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
        )
      ) {
        return state;
      }

      return type === "income"
        ? { incomeCategories: [...state.incomeCategories, trimmed] }
        : { categories: [...state.categories, trimmed] };
    });
  },
  removeCategory: (type, category) => {
    set((state) => {
      const matches = (current: string) =>
        current.toLocaleLowerCase() !== category.toLocaleLowerCase();
      return type === "income"
        ? { incomeCategories: state.incomeCategories.filter(matches) }
        : { categories: state.categories.filter(matches) };
    });
  },
  replaceTransactions: (transactions, categories, incomeCategories) => {
    set({ transactions, categories, incomeCategories });
  },
});
