"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import { createBudgetsStore } from "../model/budget-store";
import type { BudgetsStore } from "../model/types";
import { useToastStore } from "@/stores/toasts";
import {
  getPersistenceErrorMessage,
  claimLatestPersistenceErrorNotification,
  hasPersistenceFailure,
  reportPersistenceError,
} from "@/shared/lib/persistence-error";

const BudgetsStoreContext = createContext<StoreApi<BudgetsStore> | null>(null);

export function BudgetsProvider({ children }: { children: ReactNode }) {
  // The provider owns a single client store instance for the lifetime of the app shell.
  const [store] = useState(createBudgetsStore);

  useEffect(() => {
    let active = true;

    function finishHydration() {
      if (!active) return;
      const persistenceError = hasPersistenceFailure("budgets")
        ? claimLatestPersistenceErrorNotification("budgets")
        : null;
      store.setState({ hasHydrated: true });

      if (persistenceError) {
        useToastStore
          .getState()
          .showToast(getPersistenceErrorMessage(persistenceError), "error");
      }
    }

    void store.persist
      .rehydrate()
      .then(finishHydration)
      .catch((error: unknown) => {
        console.error("Spendly could not restore budgets.", error);
        if (!hasPersistenceFailure("budgets")) {
          reportPersistenceError("budgets", "read", error);
        }
        finishHydration();
      });

    return () => {
      active = false;
    };
  }, [store]);

  return (
    <BudgetsStoreContext.Provider value={store}>
      {children}
    </BudgetsStoreContext.Provider>
  );
}

export function useBudgetsStore<T>(selector: (state: BudgetsStore) => T) {
  const store = useContext(BudgetsStoreContext);

  if (!store) {
    throw new Error("useBudgetsStore must be used within BudgetsProvider");
  }

  return useStore(store, selector);
}
