"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Check, ChevronDown, CircleDollarSign, Plus, Tag, TrendingDown, TrendingUp, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { Transaction, TransactionInput, TransactionType } from "../model/types";
import { transactionSchema, getTransactionLocalDate } from "../model/transaction-schema";
import { formatTransactionAmountInput } from "../lib/transaction-format";
import { AnimatedAlert } from "@/shared/components/ui/animated-alert";
import { Button } from "@/shared/components/ui/button";
import { dialogVariants } from "@/shared/lib/motion";
import { z } from "zod";

type TransactionFormValues = z.infer<typeof transactionSchema>;
type TransactionFormFields = z.input<typeof transactionSchema>;

const inputClasses =
  "mt-2 min-h-11 w-full rounded-xl border border-border bg-raised px-3.5 text-sm text-foreground outline-none transition focus:border-accent";
const iconButtonClasses =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-[11px] border border-border bg-surface text-muted transition hover:bg-raised hover:text-foreground";

export function TransactionFormDialog({
  transaction,
  expenseCategories,
  incomeCategories,
  onClose,
  onSave,
  onAddCategory,
}: {
  transaction: Transaction | null;
  expenseCategories: string[];
  incomeCategories: string[];
  onClose: () => void;
  onSave: (value: TransactionInput) => void;
  onAddCategory: (type: TransactionType, category: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const categoryId = useId();
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [pendingCategory, setPendingCategory] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormFields, unknown, TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: transaction
      ? {
          type: transaction.type,
          description: transaction.description ?? "",
          amount: formatTransactionAmountInput(transaction.amount),
          category: transaction.category,
          date: transaction.date,
        }
      : {
          type: "expense",
          description: "",
          amount: "",
          category: expenseCategories[0] ?? "",
          date: getTransactionLocalDate(),
        },
  });
  const selectedType = useWatch({ control, name: "type" });
  const categories =
    selectedType === "income" ? incomeCategories : expenseCategories;
  const previousTypeRef = useRef(selectedType);

  useEffect(() => {
    if (previousTypeRef.current === selectedType) return;
    previousTypeRef.current = selectedType;
    setValue("category", categories[0] ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [categories, selectedType, setValue]);

  useEffect(() => {
    if (pendingCategory && categories.includes(pendingCategory)) {
      setValue("category", pendingCategory, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [categories, pendingCategory, setValue]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function submit(value: TransactionFormValues) {
    onSave(value);
  }

  function createCategory() {
    const name = newCategory.trim();
    if (!name) return;
    const category =
      categories.find(
        (current) => current.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? name;
    onAddCategory(selectedType, category);
    setPendingCategory(category);
    setNewCategory("");
    setAddingCategory(false);
  }

  return (
    <motion.dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(520px,calc(100vw-32px))] overflow-y-auto rounded-[24px] border border-border bg-surface p-0 text-foreground shadow-panel backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      aria-labelledby={titleId}
      variants={dialogVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <form className="p-6 max-[540px]:p-5" onSubmit={handleSubmit(submit)}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-semibold tracking-[0.13em] text-muted uppercase">
              Transaction details
            </p>
            <h2 className="m-0 text-xl font-semibold tracking-[-0.04em]" id={titleId}>
              {transaction ? "Edit transaction" : "Add transaction"}
            </h2>
          </div>
          <button
            className={iconButtonClasses}
            type="button"
            onClick={onClose}
            aria-label="Close transaction form"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <fieldset className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border-0 bg-raised p-1.5">
          <legend className="sr-only">Transaction type</legend>
          {(["expense", "income"] as const).map((type) => (
            <label
              className="cursor-pointer"
              key={type}
            >
              <input
                className="peer sr-only"
                type="radio"
                value={type}
                {...register("type")}
              />
              <span className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-medium text-muted transition peer-checked:bg-surface peer-checked:text-foreground peer-checked:shadow-sm">
                {type === "expense" ? (
                  <TrendingDown size={16} aria-hidden="true" />
                ) : (
                  <TrendingUp size={16} aria-hidden="true" />
                )}
                {type === "expense" ? "Expense" : "Income"}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="grid gap-4">
          <label className="block text-xs font-medium text-subtle">
            Description <span className="text-muted">(optional)</span>
            <input
              className={inputClasses}
              placeholder="e.g. Monthly rent"
              maxLength={80}
              {...register("description")}
              aria-invalid={Boolean(errors.description)}
            />
            <AnimatedAlert
              className="mt-1.5 block text-xs text-danger"
              message={errors.description?.message}
            />
          </label>

          <div className="grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
            <label className="block text-xs font-medium text-subtle">
              Amount
              <span className="relative block">
                <CircleDollarSign
                  className="absolute top-[calc(50%+4px)] left-3 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  className={`${inputClasses} pl-9`}
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  maxLength={64}
                  {...register("amount")}
                  aria-invalid={Boolean(errors.amount)}
                />
              </span>
              <AnimatedAlert
                className="mt-1.5 block text-xs text-danger"
                message={errors.amount?.message}
              />
            </label>

            <label className="block text-xs font-medium text-subtle">
              Date
              <span className="relative block">
                <CalendarDays
                  className="absolute top-[calc(50%+4px)] left-3 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  className={`${inputClasses} pl-9`}
                  type="date"
                  max={getTransactionLocalDate()}
                  {...register("date")}
                  aria-invalid={Boolean(errors.date)}
                />
              </span>
              <AnimatedAlert
                className="mt-1.5 block text-xs text-danger"
                message={errors.date?.message}
              />
            </label>
          </div>

          <div>
            <label
              className="block text-xs font-medium text-subtle"
              htmlFor={categoryId}
            >
              Category
            </label>
            <div className="mt-2 flex gap-2">
              <span className="relative min-w-0 flex-1">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <select
                  className="min-h-11 w-full appearance-none rounded-xl border border-border bg-raised px-3.5 pr-10 pl-9 text-sm text-foreground outline-none transition focus:border-accent"
                  id={categoryId}
                  {...register("category")}
                  aria-invalid={Boolean(errors.category)}
                >
                  {categories.map((category) => (
                    <option value={category} key={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </span>
              <button
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-border bg-raised px-2.5 text-[11px] font-medium text-subtle hover:text-foreground"
                type="button"
                onClick={() => setAddingCategory((current) => !current)}
              >
                <Plus size={14} aria-hidden="true" />
                Add
              </button>
            </div>
            <AnimatedAlert
              className="mt-1.5 block text-xs text-danger"
              message={errors.category?.message}
            />
            {addingCategory && (
              <div className="mt-2 flex gap-2">
                <input
                  className="min-h-10 min-w-0 flex-1 rounded-xl border border-border bg-raised px-3 text-xs text-foreground outline-none focus:border-accent"
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.currentTarget.value)}
                  aria-label="New category name"
                  placeholder="Category name"
                  maxLength={40}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      createCategory();
                    }
                  }}
                />
                <Button
                  className="min-h-10 px-3 text-xs"
                  type="button"
                  onClick={createCategory}
                >
                  <Check size={14} aria-hidden="true" />
                  Save
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-2.5">
          <Button
            className="min-h-11 px-4 text-sm"
            variant="secondary"
            type="button"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="min-h-11 px-5 text-sm"
            type="submit"
            disabled={isSubmitting}
          >
            {transaction ? "Save changes" : "Add transaction"}
          </Button>
        </div>
      </form>
    </motion.dialog>
  );
}

