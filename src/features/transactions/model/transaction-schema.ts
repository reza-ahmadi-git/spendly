import { z } from "zod";

export function getTransactionLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export const transactionSchema = z.object({
  type: z.enum(["expense", "income"]),
  description: z.string().trim().max(80),
  amount: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d+)?$/, "Enter a valid amount.")
    .transform(Number)
    .pipe(
      z
        .number()
        .finite()
        .positive("Enter an amount greater than zero.")
        .max(1e30, "Amount must not exceed 1 followed by 30 zeros."),
    ),
  category: z.string().trim().min(1, "Choose a category."),
  date: z
    .iso.date("Choose a valid date.")
    .refine(
      (date) => date <= getTransactionLocalDate(),
      "Date cannot be in the future.",
    ),
});

