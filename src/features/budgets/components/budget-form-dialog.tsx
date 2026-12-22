"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, CircleDollarSign, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Budget } from "../model/types";
import { AnimatedAlert } from "@/shared/components/ui/animated-alert";
import { Button } from "@/shared/components/ui/button";
import { dialogVariants } from "@/shared/lib/motion";

const budgetSchema = z.object({
  category: z.string().trim().min(1, "Choose a category."),
  limit: z
    .number({ error: "Enter a valid budget amount." })
    .positive("Budget must be greater than zero."),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;

export function BudgetFormDialog({
  budget,
  categories,
  onClose,
  onSave,
}: {
  budget: Budget | null;
  categories: string[];
  onClose: () => void;
  onSave: (value: BudgetFormValues) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: budget?.category ?? categories[0] ?? "",
      limit: budget?.limit,
    },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(480px,calc(100vw-32px))] overflow-y-auto rounded-[24px] border border-border bg-surface p-0 text-foreground shadow-panel backdrop:bg-black/65 backdrop:backdrop-blur-sm"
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
      <form className="p-6 max-[540px]:p-5" onSubmit={handleSubmit(onSave)}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-semibold tracking-[0.13em] text-muted uppercase">
              Monthly category limit
            </p>
            <h2 className="m-0 text-xl font-semibold tracking-[-0.04em]" id={titleId}>
              {budget ? "Edit budget" : "Set a budget"}
            </h2>
          </div>
          <button
            className="inline-grid size-9 cursor-pointer place-items-center rounded-[11px] border border-border bg-surface text-muted hover:bg-raised hover:text-foreground"
            type="button"
            onClick={onClose}
            aria-label="Close budget form"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4">
          <label className="block text-xs font-medium text-subtle">
            Category
            {budget ? (
              <>
                <input type="hidden" {...register("category")} />
                <span className="mt-2 flex min-h-11 items-center rounded-xl border border-border bg-raised px-3.5 text-sm text-muted">
                  {budget.category}
                </span>
              </>
            ) : (
              <span className="relative mt-2 block">
                <select
                  className="min-h-11 w-full appearance-none rounded-xl border border-border bg-raised px-3.5 pr-10 text-sm text-foreground outline-none focus:border-accent"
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
            )}
            <AnimatedAlert className="mt-1.5 block text-xs text-danger" message={errors.category?.message} />
          </label>

          <label className="block text-xs font-medium text-subtle">
            Monthly limit
            <span className="relative mt-2 block">
              <CircleDollarSign className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                className="min-h-11 w-full rounded-xl border border-border bg-raised py-2 pl-9 pr-3.5 text-sm text-foreground outline-none focus:border-accent"
                type="number"
                min="0.01"
                step="any"
                inputMode="decimal"
                placeholder="0.00"
                autoFocus
                {...register("limit", { valueAsNumber: true })}
                aria-invalid={Boolean(errors.limit)}
              />
            </span>
            <AnimatedAlert className="mt-1.5 block text-xs text-danger" message={errors.limit?.message} />
          </label>
        </div>

        <div className="mt-7 flex justify-end gap-2.5">
          <Button className="min-h-11 px-4 text-sm" variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button className="min-h-11 px-5 text-sm" type="submit">
            {budget ? "Save changes" : "Set budget"}
          </Button>
        </div>
      </form>
    </motion.dialog>
  );
}
