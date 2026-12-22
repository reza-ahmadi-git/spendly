import type { PreferencesSlice, Theme, ThemeSlice } from "../types";

export const createThemeSlice: PreferencesSlice<ThemeSlice> = (set, get) => ({
  theme: "light",
  toggleTheme: () => set({ theme: get().theme === "light" ? "dark" : "light" }),
  setTheme: (theme: Theme) => {
    if (theme === "dark" || theme === "light") {
      set({ theme });
    }
  },
});
