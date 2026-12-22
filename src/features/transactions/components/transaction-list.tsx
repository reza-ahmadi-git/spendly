import { ArrowDownUp, FilterX, Plus, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import type { Currency } from "@/shared/types/currency";
import { Button } from "@/shared/components/ui/button";
import type { Transaction } from "../model/types";
import { TransactionRow } from "./transaction-row";

export function TransactionList({
  transactions,
  totalTransactions,
  hasHydrated,
  currency,
  onCreate,
  onClearFilters,
  onView,
  onEdit,
  onDelete,
}: {
  transactions: Transaction[];
  totalTransactions: number;
  hasHydrated: boolean;
  currency: Currency;
  onCreate: () => void;
  onClearFilters: () => void;
  onView: (transaction: Transaction) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}) {
  return (
    <section
      className="overflow-hidden rounded-[24px] border border-border bg-surface shadow-panel max-[680px]:rounded-[20px]"
      aria-labelledby="transaction-list-title"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-[17px] max-[540px]:px-4">
        <div>
          <h2
            className="m-0 text-sm font-semibold tracking-[-0.02em]"
            id="transaction-list-title"
          >
            All transactions
          </h2>
          <p className="mt-1.5 text-[11px] text-muted" aria-live="polite">
            {hasHydrated
              ? `${transactions.length} ${
                  transactions.length === 1 ? "result" : "results"
                }`
              : "Loading your transactions…"}
          </p>
        </div>
        <span className="hidden text-[10px] font-semibold tracking-[0.08em] text-muted uppercase min-[761px]:inline">
          Amount
        </span>
      </div>

      {!hasHydrated ? (
        <div className="grid min-h-48 place-items-center border-t border-border px-5 text-sm text-muted">
          Loading your saved transactions…
        </div>
      ) : transactions.length > 0 ? (
        <div>
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(90px,0.8fr)_minmax(110px,0.7fr)_minmax(105px,0.65fr)_78px] gap-4 border-t border-border bg-raised/60 px-5 py-2.5 text-[10px] font-semibold tracking-[0.07em] text-muted uppercase min-[761px]:grid">
            <span>Description</span>
            <span>Category</span>
            <span>Date</span>
            <span className="text-right">Amount</span>
            <span className="text-right">Actions</span>
          </div>
          <AnimatePresence initial={false}>
            {transactions.map((transaction, index) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                currency={currency}
                index={index}
                onView={() => onView(transaction)}
                onEdit={() => onEdit(transaction)}
                onDelete={() => onDelete(transaction)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : totalTransactions === 0 ? (
        <div className="grid min-h-72 place-items-center border-t border-border px-6 py-10 text-center">
          <div className="max-w-sm">
            <span className="mx-auto grid size-14 place-items-center rounded-[19px] bg-accent/10 text-accent">
              <ArrowDownUp size={23} aria-hidden="true" />
            </span>
            <h3 className="mt-4 mb-0 text-base font-semibold">
              Your transactions start here
            </h3>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-muted">
              Add your first income or expense to start understanding where
              your money goes.
            </p>
            <Button
              className="min-h-10 px-4 text-xs"
              type="button"
              onClick={onCreate}
            >
              <Plus size={15} aria-hidden="true" />
              Add first transaction
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid min-h-56 place-items-center border-t border-border px-6 py-10 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-raised text-muted">
              <Search size={20} aria-hidden="true" />
            </span>
            <h3 className="mt-3 mb-0 text-sm font-semibold">
              No matching transactions
            </h3>
            <p className="mt-1.5 mb-4 text-xs text-muted">
              Try changing your search or filters.
            </p>
            <button
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              type="button"
              onClick={onClearFilters}
            >
              <FilterX size={14} aria-hidden="true" />
              Clear filters
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
