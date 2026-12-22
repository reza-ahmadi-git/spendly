"use client";

import { Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import type { TransactionType } from "../model/types";
import { Button } from "@/shared/components/ui/button";
import { dialogVariants, listContainerVariants, listItemVariants } from "@/shared/lib/motion";

const iconButtonClasses =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-[11px] border border-border bg-surface text-muted transition hover:bg-raised hover:text-foreground";
const inputClasses =
  "mt-2 min-h-11 w-full rounded-xl border border-border bg-raised px-3.5 text-sm text-foreground outline-none transition focus:border-accent";

export function CategoryManagerDialog({
  type,
  categoryUsage,
  onClose,
  onAddCategory,
  onTypeChange,
  onDeleteCategory,
}: {
  type: TransactionType;
  categoryUsage: { name: string; transactions: number; hasBudget: boolean }[];
  onClose: () => void;
  onAddCategory: (type: TransactionType, category: string) => void;
  onTypeChange: (type: TransactionType) => void;
  onDeleteCategory: (type: TransactionType, category: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const category = newCategory.trim();
    if (!category) return;
    onAddCategory(type, category);
    setNewCategory("");
  }

  return (
    <motion.dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(500px,calc(100vw-32px))] overflow-y-auto rounded-[24px] border border-border bg-surface p-0 text-foreground shadow-panel backdrop:bg-black/65 backdrop:backdrop-blur-sm"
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
      <div className="p-6 max-[540px]:p-5">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-semibold tracking-[0.13em] text-muted uppercase">
              Customize your spending
            </p>
            <h2 className="m-0 text-xl font-semibold" id={titleId}>
              Manage categories
            </h2>
          </div>
          <button
            className={iconButtonClasses}
            type="button"
            onClick={onClose}
            aria-label="Close category manager"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div
          className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-raised p-1"
          aria-label="Category type"
        >
          {(["expense", "income"] as const).map((categoryType) => (
            <button
              className={`min-h-9 cursor-pointer rounded-lg px-3 text-xs font-medium transition ${
                type === categoryType
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
              key={categoryType}
              type="button"
              aria-pressed={type === categoryType}
              onClick={() => onTypeChange(categoryType)}
            >
              {categoryType === "expense"
                ? "Expense categories"
                : "Income categories"}
            </button>
          ))}
        </div>

        <form className="flex gap-2" onSubmit={submitCategory}>
          <label className="sr-only" htmlFor={`${titleId}-new`}>
            New category name
          </label>
          <input
            className={`${inputClasses} mt-0 min-w-0`}
            id={`${titleId}-new`}
            maxLength={40}
            placeholder="New category name"
            value={newCategory}
            onChange={(event) => setNewCategory(event.currentTarget.value)}
          />
          <Button
            className="min-h-11 shrink-0 px-3 text-xs"
            type="submit"
            disabled={!newCategory.trim()}
          >
            <Plus size={15} aria-hidden="true" />
            Add
          </Button>
        </form>

        <AnimatePresence mode="wait" initial={false}>
          {categoryUsage.length > 0 ? (
            <motion.ul
              key={type}
              className="mt-4 divide-y divide-border rounded-2xl border border-border px-3"
              variants={listContainerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.13, ease: "easeIn" }}
            >
              <AnimatePresence initial={false}>
                {categoryUsage.map(({ name, transactions, hasBudget }, index) => (
                  <motion.li
                    className="flex items-center justify-between gap-3 py-3"
                    key={name}
                    layout="position"
                    variants={listItemVariants}
                    custom={index}
                    exit="exit"
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-medium">{name}</p>
                      <p className="mt-1 mb-0 text-[11px] text-muted">
                        {transactions}{" "}
                        {transactions === 1 ? "transaction" : "transactions"}
                        {hasBudget ? " · has a budget" : ""}
                      </p>
                    </div>
                    <button
                      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border text-muted transition hover:border-danger/30 hover:bg-danger/10 hover:text-danger"
                      type="button"
                      onClick={() => onDeleteCategory(type, name)}
                      aria-label={`Delete ${name} category`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          ) : (
            <motion.p
              key={`${type}-empty`}
              className="mt-4 rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
            >
              No categories yet. Add one above to get started.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.dialog>
  );
}

