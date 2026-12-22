"use client";

import { AnimatePresence } from "motion/react";
import { Download, FileJson, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/shared/components/ui/button";
import { ConfirmDialog } from "@/shared/components/ui/dialog/confirm-dialog";
import { useToastStore } from "@/stores/toasts";
import type { Currency } from "@/shared/types/currency";
import type { Theme } from "@/stores/preferences/types";
import type { Transaction } from "@/features/transactions/model/types";
import type { Budget } from "@/features/budgets/model/types";
import { hasPersistenceFailure } from "@/shared/lib/persistence-error";
import { backupSchema, type SpendlyBackup } from "../model/backup-schema";
import { downloadBackup, maxBackupSize } from "../model/backup-utils";

type BackupSectionProps = {
  transactions: Transaction[];
  categories: string[];
  incomeCategories: string[];
  budgets: Budget[];
  theme: Theme;
  currency: Currency;
  replaceTransactions: (
    transactions: Transaction[],
    categories: string[],
    incomeCategories: string[],
  ) => void;
  replaceBudgets: (budgets: Budget[]) => void;
  setTheme: (theme: Theme) => void;
  setCurrency: (currency: Currency) => void;
  isReady: boolean;
};

const cardClasses =
  "rounded-[23px] border border-border bg-surface p-5 shadow-panel max-[540px]:rounded-[20px] max-[540px]:p-4";

export function BackupSection({
  transactions,
  categories,
  incomeCategories,
  budgets,
  theme,
  currency,
  replaceTransactions,
  replaceBudgets,
  setTheme,
  setCurrency,
  isReady,
}: BackupSectionProps) {
  const showToast = useToastStore((state) => state.showToast);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [readingBackup, setReadingBackup] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<SpendlyBackup | null>(null);

  function exportCurrentData() {
    if (!isReady) return;
    downloadBackup({
      format: "spendly-backup",
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        transactions,
        categories,
        incomeCategories,
        budgets,
        preferences: { theme, currency },
      },
    });
    showToast("Backup exported.", "success");
  }

  async function readBackupFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (file.size > maxBackupSize) {
      showToast("Backup files must be smaller than 5 MB.", "error");
      return;
    }

    setReadingBackup(true);
    let text: string;
    try {
      text = await file.text();
    } catch (error) {
      console.error("Spendly could not read the selected backup file.", error);
      showToast("Could not read the selected backup file.", "error");
      setReadingBackup(false);
      return;
    }
    setReadingBackup(false);

    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      showToast("This file is not valid JSON.", "error");
      return;
    }

    const result = backupSchema.safeParse(value);
    if (!result.success) {
      const issue = result.error.issues[0];
      showToast(
        issue
          ? `Invalid backup: ${issue.message}`
          : "This file is not a valid Spendly backup.",
        "error",
      );
      return;
    }
    setPendingBackup(result.data);
  }

  function restoreBackup() {
    if (!pendingBackup) return;
    replaceTransactions(
      pendingBackup.data.transactions,
      pendingBackup.data.categories,
      pendingBackup.data.incomeCategories,
    );
    replaceBudgets(pendingBackup.data.budgets);
    setTheme(pendingBackup.data.preferences.theme);
    setCurrency(pendingBackup.data.preferences.currency);
    setPendingBackup(null);
    const persistenceFailed =
      hasPersistenceFailure("transactions") ||
      hasPersistenceFailure("budgets") ||
      hasPersistenceFailure("preferences");
    showToast(
      persistenceFailed
        ? "Backup restored in this session, but some data could not be saved."
        : "Backup restored.",
      persistenceFailed ? "error" : "success",
    );
  }

  return (
    <section className={cardClasses} aria-labelledby="backup-title">
      <div className="mb-5">
        <h2 className="m-0 text-sm font-semibold" id="backup-title">
          Backup and restore
        </h2>
        <p className="mt-1.5 mb-0 max-w-[620px] text-xs leading-relaxed text-muted">
          Export transactions, categories, budgets, currency, and theme to a
          JSON file. Restore replaces the saved data in this browser.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3 max-[600px]:grid-cols-1">
        <BackupCount label="Transactions" count={transactions.length} />
        <BackupCount label="Categories" count={categories.length} />
        <BackupCount label="Budgets" count={budgets.length} />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button
          className="min-h-11 px-4 text-sm"
          type="button"
          onClick={exportCurrentData}
          disabled={!isReady}
        >
          <Download size={16} aria-hidden="true" />
          Export backup
        </Button>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="application/json,.json"
          aria-label="Choose a Spendly backup file"
          disabled={!isReady || readingBackup}
          onChange={readBackupFile}
        />
        <Button
          className="min-h-11 px-4 text-sm"
          variant="secondary"
          type="button"
          disabled={!isReady || readingBackup}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={16} aria-hidden="true" />
          {readingBackup ? "Reading backup…" : "Restore backup"}
        </Button>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-border bg-raised/60 p-3.5">
        <FileJson className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <p className="m-0 text-[11px] leading-relaxed text-muted">
          Backups are stored wherever you save the downloaded file. Spendly
          does not upload your data. Keep the backup somewhere safe.
        </p>
      </div>

      <AnimatePresence initial={false}>
        {pendingBackup && (
          <ConfirmDialog
            key="restore-backup"
            open
            title="Restore this backup?"
            message={`This file contains ${pendingBackup.data.transactions.length} transactions, ${pendingBackup.data.categories.length} categories, and ${pendingBackup.data.budgets.length} budgets. It will replace all current data and preferences in this browser. This cannot be undone.`}
            confirmLabel="Restore backup"
            onConfirm={restoreBackup}
            onCancel={() => setPendingBackup(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function BackupCount({ label, count }: { label: string; count: number }) {
  return (
    <div className="rounded-2xl border border-border bg-raised/60 px-3.5 py-3">
      <p className="m-0 text-[11px] text-muted">{label}</p>
      <p className="mt-1 mb-0 text-base font-semibold">{count}</p>
    </div>
  );
}
