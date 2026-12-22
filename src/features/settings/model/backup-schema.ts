import { z } from "zod";
import { defaultIncomeCategories } from "@/features/transactions/model/transaction-slice";

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const transactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["income", "expense"]),
  description: z
    .string()
    .max(80)
    .optional()
    .transform((value) => value ?? ""),
  amount: z.number().finite().positive().max(1e30),
  category: z.string().trim().min(1).max(40),
  date: z.iso
    .date()
    .refine((date) => date <= getLocalDate(), "Transaction date is in the future."),
});

const budgetSchema = z.object({
  category: z.string().trim().min(1).max(40),
  limit: z.number().positive(),
});

export const backupSchema = z
  .object({
    format: z.literal("spendly-backup"),
    version: z.union([z.literal(1), z.literal(2)]),
    exportedAt: z.string().min(1),
    data: z.object({
      transactions: z
        .array(transactionSchema)
        .refine(
          (transactions) =>
            new Set(transactions.map(({ id }) => id)).size ===
            transactions.length,
          "Transaction IDs must be unique.",
        ),
      categories: z
        .array(z.string().trim().min(1).max(40))
        .refine(
          (categories) =>
            new Set(categories.map((category) => category.toLocaleLowerCase()))
              .size === categories.length,
          "Category names must be unique.",
        ),
      incomeCategories: z
        .array(z.string().trim().min(1).max(40))
        .optional()
        .refine(
          (categories) =>
            !categories ||
            new Set(categories.map((category) => category.toLocaleLowerCase()))
              .size === categories.length,
          "Income category names must be unique.",
        ),
      budgets: z
        .array(budgetSchema)
        .refine(
          (budgets) =>
            new Set(
              budgets.map(({ category }) => category.toLocaleLowerCase()),
            ).size === budgets.length,
          "Budget categories must be unique.",
        ),
      preferences: z.object({
        theme: z.enum(["light", "dark"]),
        currency: z.enum(["USD", "TOMAN"]),
      }),
    }),
  })
  .superRefine((backup, context) => {
    const expenseCategories = new Set(
      backup.data.categories.map((category) =>
        category.toLocaleLowerCase(),
      ),
    );
    const invalidBudgets = backup.data.budgets.filter(
      (budget) =>
        !expenseCategories.has(budget.category.toLocaleLowerCase()),
    );

    if (invalidBudgets.length > 0) {
      context.addIssue({
        code: "custom",
        path: ["data", "budgets"],
        message: `Invalid backup: budget categories must exist in expense categories (${invalidBudgets
          .map((budget) => budget.category)
          .join(", ")})`,
      });
    }
  })
  .transform((backup) => {
    const incomeCategories =
      backup.data.incomeCategories ??
      [
        ...defaultIncomeCategories,
        ...backup.data.transactions
          .filter(({ type }) => type === "income")
          .map(({ category }) => category),
      ].filter(
        (category, index, list) =>
          list.findIndex(
            (candidate) =>
              candidate.toLocaleLowerCase() === category.toLocaleLowerCase(),
          ) === index,
      );

    return {
      format: backup.format,
      version: 2 as const,
      exportedAt: backup.exportedAt,
      data: { ...backup.data, incomeCategories },
    };
  });

export type SpendlyBackup = z.infer<typeof backupSchema>;
