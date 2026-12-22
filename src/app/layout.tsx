import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { PREFERENCES_STORAGE_KEY } from "@/stores/preferences/constants";
import { AppShell } from "@/shared/components/layout/app-shell";
import { ToastContainer } from "@/shared/components/ui/toast/toast-container";
import { ThemeProvider } from "@/providers/theme-provider";
import { AppDataProvider } from "@/providers/app-data-provider";
import { MotionProvider } from "@/providers/motion-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// This script runs before React hydration so the saved theme is applied before the first painted UI.
const themeInitializationScript = `
  (function () {
    try {
      var storageKey = ${JSON.stringify(PREFERENCES_STORAGE_KEY)};
      var rawPreferences = localStorage.getItem(storageKey);
      var theme = null;

      if (rawPreferences !== null) {
        var savedPreferences = JSON.parse(rawPreferences);
        var savedTheme = savedPreferences && savedPreferences.state && savedPreferences.state.theme;
        if (savedTheme === "dark" || savedTheme === "light") theme = savedTheme;
      } else {
        var legacyTheme = localStorage.getItem("spendly:theme");
        if (legacyTheme === "dark" || legacyTheme === "light") theme = legacyTheme;
      }

      document.documentElement.dataset.theme = theme || "light";
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

export const metadata: Metadata = {
  title: {
    default: "Spendly — Personal finance, made simple",
    template: "%s | Spendly",
  },
  description:
    "Track everyday spending, understand your habits, and make a budget that works for you.",
  applicationName: "Spendly",
  keywords: [
    "personal finance",
    "expense tracker",
    "budget planner",
    "spending insights",
  ],
  openGraph: {
    title: "Spendly — Personal finance, made simple",
    description:
      "A simple, private way to track your spending and understand your money.",
    siteName: "Spendly",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Spendly — Personal finance, made simple",
    description:
      "A simple, private way to track your spending and understand your money.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} antialiased`}
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
        />
      </head>
      <body>
        <MotionProvider>
          <ThemeProvider>
            <AppDataProvider>
              <AppShell>{children}</AppShell>
            </AppDataProvider>
          </ThemeProvider>
          <ToastContainer />
        </MotionProvider>
      </body>
    </html>
  );
}
