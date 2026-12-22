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
import { createTransactionsStore } from "../model/transaction-store";
import type { TransactionsStore } from "../model/types";
import { useToastStore } from "@/stores/toasts";
import {
  getPersistenceErrorMessage,
  claimLatestPersistenceErrorNotification,
  hasPersistenceFailure,
  reportPersistenceError,
} from "@/shared/lib/persistence-error";

const TransactionsStoreContext =
  createContext<StoreApi<TransactionsStore> | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  // Keeping the store instance in provider state prevents SSR or sibling remounts from sharing mutable finance data.
  const [store] = useState(createTransactionsStore);

  useEffect(() => {
    let active = true;

    function finishHydration() {
      if (!active) return;
      const persistenceError = hasPersistenceFailure("transactions")
        ? claimLatestPersistenceErrorNotification("transactions")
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
        console.error("Spendly could not restore transactions.", error);
        if (!hasPersistenceFailure("transactions")) {
          reportPersistenceError("transactions", "read", error);
        }
        finishHydration();
      });

    return () => {
      active = false;
    };
  }, [store]);

  return (
    <TransactionsStoreContext.Provider value={store}>
      {children}
    </TransactionsStoreContext.Provider>
  );
}

export function useTransactionsStore<T>(
  selector: (state: TransactionsStore) => T,
) {
  const store = useContext(TransactionsStoreContext);

  if (!store) {
    throw new Error(
      "useTransactionsStore must be used within TransactionsProvider",
    );
  }

  return useStore(store, selector);
}
