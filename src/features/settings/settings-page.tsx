"use client";

import { Check, CircleDollarSign, Moon, Sun } from "lucide-react";
import { usePreferencesStore } from "@/providers/theme-provider";
import { useTransactionsStore } from "@/features/transactions/providers/transactions-provider";
import { useBudgetsStore } from "@/features/budgets/providers/budgets-provider";
import { Button } from "@/shared/components/ui/button";
import { BackupSection } from "./components/backup-section";

const cardClasses =
  "rounded-[23px] border border-border bg-surface p-5 shadow-panel max-[540px]:rounded-[20px] max-[540px]:p-4";

export function SettingsPage() {
  const theme = usePreferencesStore((state) => state.theme);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const currency = usePreferencesStore((state) => state.currency);
  const setCurrency = usePreferencesStore((state) => state.setCurrency);
  const preferencesHydrated = usePreferencesStore(
    (state) => state.hasHydrated,
  );
  const transactions = useTransactionsStore((state) => state.transactions);
  const categories = useTransactionsStore((state) => state.categories);
  const incomeCategories = useTransactionsStore(
    (state) => state.incomeCategories,
  );
  const replaceTransactions = useTransactionsStore(
    (state) => state.replaceTransactions,
  );
  const transactionsHydrated = useTransactionsStore(
    (state) => state.hasHydrated,
  );
  const budgets = useBudgetsStore((state) => state.budgets);
  const replaceBudgets = useBudgetsStore((state) => state.replaceBudgets);
  const budgetsHydrated = useBudgetsStore((state) => state.hasHydrated);
  const isReady =
    preferencesHydrated && transactionsHydrated && budgetsHydrated;

  return (
    <div className="mx-auto max-w-[920px]">
      <div className="mb-7 mt-1">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
          Make Spendly yours
        </p>
        <h1 className="m-0 text-[clamp(25px,3vw,34px)] leading-[1.12] font-semibold tracking-[-0.055em] max-[680px]:text-[27px]">
          Settings
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Preferences and a portable backup of your local data.
        </p>
      </div>

      <div className="grid gap-4">
        <section className={cardClasses} aria-labelledby="appearance-title">
          <div className="mb-5">
            <h2 className="m-0 text-sm font-semibold" id="appearance-title">
              Appearance
            </h2>
            <p className="mt-1.5 mb-0 text-xs leading-relaxed text-muted">
              Choose the theme used across Spendly.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
            <Button
              className="min-h-12 justify-start px-4 text-sm"
              variant={theme === "light" ? "primary" : "secondary"}
              type="button"
              aria-pressed={theme === "light"}
              disabled={!isReady}
              onClick={() => setTheme("light")}
            >
              <Sun size={17} aria-hidden="true" />
              Light mode
              {theme === "light" && <Check className="ml-auto" size={16} />}
            </Button>
            <Button
              className="min-h-12 justify-start px-4 text-sm"
              variant={theme === "dark" ? "primary" : "secondary"}
              type="button"
              aria-pressed={theme === "dark"}
              disabled={!isReady}
              onClick={() => setTheme("dark")}
            >
              <Moon size={17} aria-hidden="true" />
              Dark mode
              {theme === "dark" && <Check className="ml-auto" size={16} />}
            </Button>
          </div>
          <p className="mt-4 mb-0 text-[11px] text-muted">
            The selected theme is applied immediately and saved in this browser.
          </p>
        </section>

        <section className={cardClasses} aria-labelledby="currency-title">
          <div className="mb-5">
            <h2 className="m-0 text-sm font-semibold" id="currency-title">
              Currency
            </h2>
            <p className="mt-1.5 mb-0 text-xs leading-relaxed text-muted">
              This choice updates amount formatting throughout the app.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
            <Button
              className="min-h-12 justify-start px-4 text-sm"
              variant={currency === "USD" ? "primary" : "secondary"}
              type="button"
              aria-pressed={currency === "USD"}
              disabled={!isReady}
              onClick={() => setCurrency("USD")}
            >
              <CircleDollarSign size={17} aria-hidden="true" />
              US Dollar (USD)
              {currency === "USD" && <Check className="ml-auto" size={16} />}
            </Button>
            <Button
              className="min-h-12 justify-start px-4 text-sm"
              variant={currency === "TOMAN" ? "primary" : "secondary"}
              type="button"
              aria-pressed={currency === "TOMAN"}
              disabled={!isReady}
              onClick={() => setCurrency("TOMAN")}
            >
              <CircleDollarSign size={17} aria-hidden="true" />
              Toman
              {currency === "TOMAN" && <Check className="ml-auto" size={16} />}
            </Button>
          </div>
          <p className="mt-4 mb-0 text-[11px] text-muted">
            Amounts remain unchanged; only the displayed currency label and format change.
          </p>
        </section>

        <BackupSection
          transactions={transactions}
          categories={categories}
          incomeCategories={incomeCategories}
          budgets={budgets}
          theme={theme}
          currency={currency}
          replaceTransactions={replaceTransactions}
          replaceBudgets={replaceBudgets}
          setTheme={setTheme}
          setCurrency={setCurrency}
          isReady={isReady}
        />
      </div>
    </div>
  );
}
