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
import { createPreferencesStore } from "@/stores/preferences";
import type { PreferencesStore } from "@/stores/preferences/types";
import { useToastStore } from "@/stores/toasts";
import {
  getPersistenceErrorMessage,
  claimLatestPersistenceErrorNotification,
  hasPersistenceFailure,
  reportPersistenceError,
} from "@/shared/lib/persistence-error";

const PreferencesStoreContext =
  createContext<StoreApi<PreferencesStore> | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // A store instance is created once per mounted provider, keeping persisted browser state out of Server Component lifecycles.
  const [store] = useState(createPreferencesStore);

  useEffect(() => {
    let active = true;
    const unsubscribe = store.subscribe((state, previousState) => {
      if (state.theme !== previousState.theme) {
        document.documentElement.dataset.theme = state.theme;
      }
    });

    function finishHydration() {
      if (!active) return;
      const persistenceError = hasPersistenceFailure("preferences")
        ? claimLatestPersistenceErrorNotification("preferences")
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
        console.error("Spendly could not restore preferences.", error);
        if (!hasPersistenceFailure("preferences")) {
          reportPersistenceError("preferences", "read", error);
        }
        finishHydration();
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [store]);

  return (
    <PreferencesStoreContext.Provider value={store}>
      {children}
    </PreferencesStoreContext.Provider>
  );
}

export function usePreferencesStore<T>(
  selector: (state: PreferencesStore) => T,
) {
  const store = useContext(PreferencesStoreContext);

  if (!store) {
    throw new Error(
      "usePreferencesStore must be used within ThemeProvider",
    );
  }

  return useStore(store, selector);
}
