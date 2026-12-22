import { createStore } from "zustand/vanilla";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import {
  LEGACY_CURRENCY_STORAGE_KEY,
  LEGACY_THEME_STORAGE_KEY,
  PREFERENCES_STORAGE_KEY,
  PREFERENCES_STORAGE_VERSION,
} from "./constants";
import { createCurrencySlice } from "./slices/currency-slice";
import { createThemeSlice } from "./slices/theme-slice";
import type { PreferencesStore } from "./types";
import { createLocalStorageAdapter } from "@/shared/lib/local-storage";

type PersistedPreferences = Pick<PreferencesStore, "theme" | "currency">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Persistence may contain older or manually edited values, so every restored field is validated before it reaches the UI.
function sanitizePreferences(value: unknown): PersistedPreferences {
  const preferences = isRecord(value) ? value : {};
  return {
    theme:
      preferences.theme === "light" || preferences.theme === "dark"
        ? preferences.theme
        : "light",
    currency:
      preferences.currency === "TOMAN" || preferences.currency === "USD"
        ? preferences.currency
        : "USD",
  };
}

function createPreferencesStorage(): StateStorage {
  const getItem = (name: string) => {
    if (typeof window === "undefined") return null;
    const stored = window.localStorage.getItem(name);
    if (stored !== null) {
      try {
        const parsed: unknown = JSON.parse(stored);
        if (!isRecord(parsed) || !isRecord(parsed.state)) {
          return JSON.stringify({ state: {}, version: 0 });
        }
        const state = parsed.state;
        const isCurrentAndValid =
          parsed.version === PREFERENCES_STORAGE_VERSION &&
          (state.theme === "dark" || state.theme === "light") &&
          (state.currency === "USD" || state.currency === "TOMAN");
        return JSON.stringify({
          state: sanitizePreferences(state),
          version: isCurrentAndValid ? PREFERENCES_STORAGE_VERSION : 0,
        });
      } catch {
        return JSON.stringify({ state: {}, version: 0 });
      }
    }

    const legacy: Record<string, string> = {};
    const oldTheme = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    const oldCurrency = window.localStorage.getItem(
      LEGACY_CURRENCY_STORAGE_KEY,
    );
    if (oldTheme === "dark" || oldTheme === "light") legacy.theme = oldTheme;
    if (oldCurrency === "USD" || oldCurrency === "TOMAN") {
      legacy.currency = oldCurrency;
    }
    return Object.keys(legacy).length > 0
      ? JSON.stringify({ state: legacy, version: 0 })
      : null;
  };

  return createLocalStorageAdapter(
    "preferences",
    getItem,
    (name, value) => {
      window.localStorage.setItem(name, value);
      window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_CURRENCY_STORAGE_KEY);
    },
  );
}

export function createPreferencesStore() {
  return createStore<PreferencesStore>()(
    persist(
      (...args) => ({
        ...createThemeSlice(...args),
        ...createCurrencySlice(...args),
        hasHydrated: false,
      }),
      {
        name: PREFERENCES_STORAGE_KEY,
        version: PREFERENCES_STORAGE_VERSION,
        storage: createJSONStorage<PersistedPreferences>(
          createPreferencesStorage,
        ),
        skipHydration: true,
        partialize: ({ theme, currency }) => ({ theme, currency }),
        migrate: (persistedState) => sanitizePreferences(persistedState),
        merge: (persistedState, currentState) => ({
          ...currentState,
          ...sanitizePreferences(persistedState),
        }),
      },
    ),
  );
}
