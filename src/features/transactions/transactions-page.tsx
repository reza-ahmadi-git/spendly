"use client";

import {
  Plus,
  Tag,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";
import { AnimatePresence } from "motion/react";
import { usePreferencesStore } from "@/providers/theme-provider";
import { useBudgetsStore } from "@/features/budgets/providers/budgets-provider";
import { ConfirmDialog } from "@/shared/components/ui/dialog/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { useToastStore } from "@/stores/toasts";
import { formatMoney } from "@/shared/lib/format-money";
import {
  useTransactionsStore,
} from "./providers/transactions-provider";
import type {
  Transaction,
  TransactionInput,
  TransactionType,
} from "./model/types";
import { hasPersistenceFailure } from "@/shared/lib/persistence-error";
import {
  filterTransactions,
  type TransactionFilters,
} from "./model/filter-transactions";
import { TransactionFormDialog } from "./components/transaction-form-dialog";
import { TransactionDetailsDialog } from "./components/transaction-details-dialog";
import { CategoryManagerDialog } from "./components/category-manager-dialog";
import { TransactionFiltersPanel } from "./components/transaction-filters";
import { TransactionList } from "./components/transaction-list";

const emptyFilters: TransactionFilters = {
  search: "",
  type: "all",
  category: "",
  fromDate: "",
  toDate: "",
};

export function TransactionsPage() {
  const transactions = useTransactionsStore((state) => state.transactions);
  const categories = useTransactionsStore((state) => state.categories);
  const incomeCategories = useTransactionsStore(
    (state) => state.incomeCategories,
  );
  const hasHydrated = useTransactionsStore((state) => state.hasHydrated);
  const addTransaction = useTransactionsStore((state) => state.addTransaction);
  const updateTransaction = useTransactionsStore(
    (state) => state.updateTransaction,
  );
  const deleteTransaction = useTransactionsStore(
    (state) => state.deleteTransaction,
  );
  const addCategory = useTransactionsStore((state) => state.addCategory);
  const removeCategory = useTransactionsStore((state) => state.removeCategory);
  const budgets = useBudgetsStore((state) => state.budgets);
  const deleteBudget = useBudgetsStore((state) => state.deleteBudget);
  const currency = usePreferencesStore((state) => state.currency);
  const [filters, setFilters] = useState<TransactionFilters>(emptyFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [viewingTransaction, setViewingTransaction] =
    useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);
  const [managingCategories, setManagingCategories] = useState(false);
  const [managingCategoryType, setManagingCategoryType] =
    useState<TransactionType>("expense");
  const [deletingCategory, setDeletingCategory] = useState<{
    type: TransactionType;
    name: string;
  } | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  const visibleTransactions = useMemo(() => {
    return filterTransactions(transactions, filters);
  }, [filters, transactions]);

  const incomeTotal = transactions.reduce(
    (total, transaction) =>
      transaction.type === "income" ? total + transaction.amount : total,
    0,
  );
  const expenseTotal = transactions.reduce(
    (total, transaction) =>
      transaction.type === "expense" ? total + transaction.amount : total,
    0,
  );
  const hasActiveFilters =
    filters.search !== "" ||
    filters.type !== "all" ||
    filters.category !== "" ||
    filters.fromDate !== "" ||
    filters.toDate !== "";
  const filterCategories = (
    filters.type === "income"
      ? incomeCategories
      : filters.type === "expense"
        ? categories
        : [...categories, ...incomeCategories]
  ).filter(
    (category, index, list) =>
      list.findIndex(
        (candidate) =>
          candidate.toLocaleLowerCase() === category.toLocaleLowerCase(),
      ) === index,
  );
  const managingCategoriesList =
    managingCategoryType === "income" ? incomeCategories : categories;
  const categoryUsage = managingCategoriesList.map((category) => ({
    name: category,
    transactions: transactions.filter(
      (transaction) =>
        transaction.type === managingCategoryType &&
        transaction.category.toLocaleLowerCase() ===
          category.toLocaleLowerCase(),
    ).length,
    hasBudget:
      (managingCategoryType === "expense" ||
        !categories.some(
          (expenseCategory) =>
            expenseCategory.toLocaleLowerCase() === category.toLocaleLowerCase(),
        )) &&
      budgets.some(
        (budget) =>
          budget.category.toLocaleLowerCase() === category.toLocaleLowerCase(),
      ),
  }));
  const formExpenseCategories =
    editingTransaction &&
    editingTransaction.type === "expense" &&
    !categories.some(
      (category) =>
        category.toLocaleLowerCase() ===
        editingTransaction.category.toLocaleLowerCase(),
    )
      ? [...categories, editingTransaction.category]
      : categories;
  const formIncomeCategories =
    editingTransaction &&
    editingTransaction.type === "income" &&
    !incomeCategories.some(
      (category) =>
        category.toLocaleLowerCase() ===
        editingTransaction.category.toLocaleLowerCase(),
    )
      ? [...incomeCategories, editingTransaction.category]
      : incomeCategories;

  function openCreateForm() {
    setEditingTransaction(null);
    setFormOpen(true);
  }

  function openEditForm(transaction: Transaction) {
    setEditingTransaction(transaction);
    setFormOpen(true);
  }

  function saveTransaction(value: TransactionInput) {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, value);
    } else {
      addTransaction(value);
    }
    showToast(
      hasPersistenceFailure("transactions")
        ? "Transaction changed in this session, but could not be saved."
        : editingTransaction
          ? "Transaction updated."
          : "Transaction added.",
      hasPersistenceFailure("transactions")
        ? "error"
        : "success",
    );
    setFormOpen(false);
    setEditingTransaction(null);
  }

  function confirmDelete() {
    if (!deletingTransaction) return;
    deleteTransaction(deletingTransaction.id);
    showToast(
      hasPersistenceFailure("transactions")
        ? "Transaction removed in this session, but could not be saved."
        : "Transaction deleted.",
      hasPersistenceFailure("transactions") ? "error" : "success",
    );
    setDeletingTransaction(null);
  }

  function confirmCategoryDelete() {
    if (!deletingCategory) return;
    const expenseCategoryExists = categories.some(
      (category) =>
        category.toLocaleLowerCase() ===
        deletingCategory.name.toLocaleLowerCase(),
    );
    const matchingBudget = budgets.some(
      (budget) =>
        budget.category.toLocaleLowerCase() ===
        deletingCategory.name.toLocaleLowerCase(),
    );
    const deletesBudget =
      matchingBudget &&
      (deletingCategory.type === "expense" || !expenseCategoryExists);

    removeCategory(deletingCategory.type, deletingCategory.name);
    if (deletesBudget) {
      deleteBudget(deletingCategory.name);
    }
    const persistenceFailed =
      hasPersistenceFailure("transactions") ||
      (deletesBudget && hasPersistenceFailure("budgets"));
    showToast(
      persistenceFailed
        ? "Category deleted in this session, but one or more changes could not be saved."
        : "Category deleted. Existing transactions were kept.",
      persistenceFailed ? "error" : "success",
    );
    setDeletingCategory(null);
  }

  function editViewedTransaction() {
    if (!viewingTransaction) return;
    setEditingTransaction(viewingTransaction);
    setViewingTransaction(null);
    setFormOpen(true);
  }

  function updateFilter<Key extends keyof TransactionFilters>(
    key: Key,
    value: TransactionFilters[Key],
  ) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-7 mt-1 flex items-end justify-between gap-4 max-[680px]:mb-5 max-[680px]:items-start">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
            Your activity
          </p>
          <h1 className="m-0 text-[clamp(25px,3vw,34px)] leading-[1.12] font-semibold tracking-[-0.055em] max-[680px]:text-[27px]">
            Transactions
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            A clear view of every dollar in and out.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            className="min-h-11 px-3 text-xs max-[520px]:size-11 max-[520px]:px-0"
            variant="secondary"
            type="button"
            onClick={() => setManagingCategories(true)}
            aria-label="Manage categories"
          >
            <Tag size={15} aria-hidden="true" />
            <span className="max-[520px]:sr-only">Categories</span>
          </Button>
          <Button
            className="min-h-11 px-4 text-sm shadow-sm hover:-translate-y-px max-[520px]:size-11 max-[520px]:px-0"
            type="button"
            onClick={openCreateForm}
          >
            <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
            <span className="max-[520px]:sr-only">Add transaction</span>
          </Button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3 max-[680px]:gap-2">
        <section className="rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3" aria-label="Transaction count">
          <p className="m-0 text-xs text-muted">Transactions</p>
          <p className="mt-2 mb-0 text-xl font-semibold tracking-[-0.04em] max-[520px]:text-lg">
            {hasHydrated ? transactions.length : "—"}
          </p>
        </section>
        <section className="rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3" aria-label="Total income">
          <p className="m-0 inline-flex items-center gap-1.5 text-xs text-muted">
            <TrendingUp size={14} className="text-success" aria-hidden="true" />
            Income
          </p>
          <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em] text-success max-[520px]:text-[15px]">
            {hasHydrated ? formatMoney(incomeTotal, currency) : "—"}
          </p>
        </section>
        <section className="rounded-[20px] border border-border bg-surface p-4 shadow-panel max-[520px]:rounded-2xl max-[520px]:p-3" aria-label="Total expenses">
          <p className="m-0 inline-flex items-center gap-1.5 text-xs text-muted">
            <TrendingDown size={14} className="text-danger" aria-hidden="true" />
            Expenses
          </p>
          <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em] text-foreground max-[520px]:text-[15px]">
            {hasHydrated ? formatMoney(expenseTotal, currency) : "—"}
          </p>
        </section>
      </div>

      <TransactionFiltersPanel
        filters={filters}
        categories={filterCategories}
        hasActiveFilters={hasActiveFilters}
        onFilterChange={updateFilter}
        onClear={() => setFilters(emptyFilters)}
      />

      <TransactionList
        transactions={visibleTransactions}
        totalTransactions={transactions.length}
        hasHydrated={hasHydrated}
        currency={currency}
        onCreate={openCreateForm}
        onClearFilters={() => setFilters(emptyFilters)}
        onView={setViewingTransaction}
        onEdit={openEditForm}
        onDelete={setDeletingTransaction}
      />

      <AnimatePresence initial={false}>
        {formOpen && (
          <TransactionFormDialog
            key="transaction-form"
            transaction={editingTransaction}
            expenseCategories={formExpenseCategories}
            incomeCategories={formIncomeCategories}
            onClose={() => {
              setFormOpen(false);
              setEditingTransaction(null);
            }}
            onSave={saveTransaction}
            onAddCategory={(type, category) => addCategory(type, category)}
          />
        )}
        {viewingTransaction && (
          <TransactionDetailsDialog
            key={`transaction-details-${viewingTransaction.id}`}
            transaction={viewingTransaction}
            currency={currency}
            onClose={() => setViewingTransaction(null)}
            onEdit={editViewedTransaction}
          />
        )}
        {managingCategories && (
          <CategoryManagerDialog
            key="category-manager"
            type={managingCategoryType}
            categoryUsage={categoryUsage}
            onClose={() => setManagingCategories(false)}
            onAddCategory={(type, category) => {
              const list =
                type === "income" ? incomeCategories : categories;
              const alreadyExists = list.some(
                (current) =>
                  current.toLocaleLowerCase() === category.toLocaleLowerCase(),
              );
              addCategory(type, category);
              showToast(
                hasPersistenceFailure("transactions")
                  ? "Category changed in this session, but could not be saved."
                  : alreadyExists
                    ? "That category already exists."
                    : "Category added.",
                hasPersistenceFailure("transactions")
                  ? "error"
                  : alreadyExists
                    ? "info"
                    : "success",
              );
            }}
            onTypeChange={setManagingCategoryType}
            onDeleteCategory={(type, name) =>
              setDeletingCategory({ type, name })
            }
          />
        )}
        {deletingTransaction && (
          <ConfirmDialog
            key="delete-transaction"
            open
            title="Delete transaction?"
            message={`“${deletingTransaction.description}” will be permanently removed from this browser.`}
            confirmLabel="Delete transaction"
            onConfirm={confirmDelete}
            onCancel={() => setDeletingTransaction(null)}
          />
        )}
        {deletingCategory && (
          <ConfirmDialog
            key="delete-category"
            open
            title="Delete category?"
            message={(() => {
              const usage = categoryUsage.find(
                ({ name }) => name === deletingCategory.name,
              );
              const transactionNote =
                usage && usage.transactions > 0
                  ? ` ${usage.transactions} existing ${
                      usage.transactions === 1 ? "transaction" : "transactions"
                    } will keep this category name.`
                  : "";
              const budgetNote = usage?.hasBudget
                ? " Its budget will also be removed."
                : "";
              return `“${deletingCategory.name}” will no longer be available for new ${deletingCategory.type} transactions.${transactionNote}${budgetNote}`;
            })()}
            confirmLabel="Delete category"
            onConfirm={confirmCategoryDelete}
            onCancel={() => setDeletingCategory(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
