import { ChevronDown, FilterX, Search } from "lucide-react";
import type { TransactionFilters } from "../model/filter-transactions";

const inputClasses =
  "mt-2 min-h-11 w-full rounded-xl border border-border bg-raised px-3.5 text-sm text-foreground outline-none transition focus:border-accent";

export function TransactionFiltersPanel({
  filters,
  categories,
  hasActiveFilters,
  onFilterChange,
  onClear,
}: {
  filters: TransactionFilters;
  categories: string[];
  hasActiveFilters: boolean;
  onFilterChange: <Key extends keyof TransactionFilters>(
    key: Key,
    value: TransactionFilters[Key],
  ) => void;
  onClear: () => void;
}) {
  return (
    <section
      className="mb-5 rounded-[23px] border border-border bg-surface p-4 shadow-panel max-[680px]:rounded-[20px] max-[680px]:p-3.5"
      aria-label="Transaction filters"
    >
      <div className="grid grid-cols-[minmax(180px,1.6fr)_repeat(4,minmax(110px,1fr))_auto] items-end gap-2.5 max-[1120px]:grid-cols-3 max-[600px]:grid-cols-2">
        <label className="block text-[11px] font-medium text-muted max-[600px]:col-span-2">
          Search
          <span className="relative block">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              className={`${inputClasses} min-h-10 mt-1.5 pl-9 text-xs`}
              type="search"
              placeholder="Description or category"
              value={filters.search}
              onChange={(event) =>
                onFilterChange("search", event.currentTarget.value)
              }
            />
          </span>
        </label>
        <label className="block text-[11px] font-medium text-muted">
          Type
          <span className="relative block">
            <select
              className={`${inputClasses} min-h-10 mt-1.5 appearance-none pr-9 pl-2.5 text-xs`}
              value={filters.type}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (
                  value === "all" ||
                  value === "expense" ||
                  value === "income"
                ) {
                  onFilterChange("type", value);
                }
              }}
            >
              <option value="all">All types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-[calc(50%+3px)] right-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </span>
        </label>
        <label className="block text-[11px] font-medium text-muted">
          Category
          <span className="relative block">
            <select
              className={`${inputClasses} min-h-10 mt-1.5 appearance-none pr-9 pl-2.5 text-xs`}
              value={filters.category}
              onChange={(event) =>
                onFilterChange("category", event.currentTarget.value)
              }
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option value={category} key={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-[calc(50%+3px)] right-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </span>
        </label>
        <label className="block text-[11px] font-medium text-muted">
          From
          <input
            className={`${inputClasses} min-h-10 mt-1.5 px-2 text-xs`}
            aria-label="From date"
            type="date"
            value={filters.fromDate}
            onChange={(event) =>
              onFilterChange("fromDate", event.currentTarget.value)
            }
          />
        </label>
        <label className="block text-[11px] font-medium text-muted">
          To
          <input
            className={`${inputClasses} min-h-10 mt-1.5 px-2 text-xs`}
            aria-label="To date"
            type="date"
            value={filters.toDate}
            onChange={(event) =>
              onFilterChange("toDate", event.currentTarget.value)
            }
          />
        </label>
        {hasActiveFilters && (
          <button
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-raised px-3 text-xs text-subtle hover:text-foreground max-[1120px]:col-span-3 max-[600px]:col-span-2"
            type="button"
            onClick={onClear}
          >
            <FilterX size={14} aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
