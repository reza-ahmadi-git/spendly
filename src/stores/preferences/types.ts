import type { StateCreator } from "zustand";
import type { Currency } from "@/shared/types/currency";

export type Theme = "dark" | "light";
export type { Currency } from "@/shared/types/currency";

export type ThemeSlice = {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
};

export type CurrencySlice = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
};

export type PreferencesStore = ThemeSlice &
  CurrencySlice & {
    hasHydrated: boolean;
  };

export type PreferencesSlice<TSlice> = StateCreator<
  PreferencesStore,
  [],
  [],
  TSlice
>;
