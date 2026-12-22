import type { Currency, CurrencySlice, PreferencesSlice } from "../types";

export const createCurrencySlice: PreferencesSlice<CurrencySlice> = (set) => ({
  currency: "USD",
  setCurrency: (currency: Currency) => {
    if (currency === "USD" || currency === "TOMAN") {
      set({ currency });
    }
  },
});
