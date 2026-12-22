"use client";

import type { ReactNode } from "react";
import { BudgetsProvider } from "@/features/budgets/providers/budgets-provider";
import { TransactionsProvider } from "@/features/transactions/providers/transactions-provider";
import { useEffect } from "react";
import { useToastStore } from "@/stores/toasts";
import {
  claimPersistenceErrorNotification,
  getPersistenceErrorMessage,
  persistenceErrorEvent,
  type PersistenceErrorDetail,
} from "@/shared/lib/persistence-error";

export function AppDataProvider({ children }: { children: ReactNode }) {
  const showToast = useToastStore((state) => state.showToast);

  useEffect(() => {
    const handlePersistenceError = (event: Event) => {
      const detail = (event as CustomEvent<PersistenceErrorDetail>).detail;
      if (!detail || !claimPersistenceErrorNotification(detail)) return;
      showToast(getPersistenceErrorMessage(detail), "error");
    };

    window.addEventListener(persistenceErrorEvent, handlePersistenceError);
    return () =>
      window.removeEventListener(persistenceErrorEvent, handlePersistenceError);
  }, [showToast]);

  return (
    <TransactionsProvider>
      <BudgetsProvider>{children}</BudgetsProvider>
    </TransactionsProvider>
  );
}
