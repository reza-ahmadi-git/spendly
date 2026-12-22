"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  WalletCards,
} from "lucide-react";
import type { ReactNode } from "react";
import { usePreferencesStore } from "@/providers/theme-provider";
import { pageVariants } from "@/shared/lib/motion";

const navigation = [
  { href: "/", label: "Overview", Icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", Icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", Icon: WalletCards },
  { href: "/reports", label: "Insights", Icon: ChartNoAxesCombined },
  { href: "/settings", label: "Settings", Icon: Settings },
];

const brandMarkClasses =
  "inline-flex size-[38px] items-center justify-center rounded-[14px] border border-white/15 bg-[#171719] text-[#d5a5fa] max-[680px]:size-[34px] max-[680px]:rounded-xl";

function CurrencySelector() {
  const currency = usePreferencesStore((state) => state.currency);
  const setCurrency = usePreferencesStore((state) => state.setCurrency);

  return (
    <label className="flex items-center gap-2 rounded-xl border border-border bg-surface px-2.5 text-muted max-[680px]:gap-[5px] max-[680px]:px-[7px]">
      <CircleDollarSign
        className="size-[15px] max-[680px]:hidden"
        aria-hidden="true"
      />
      <span className="sr-only">Display currency</span>
      <select
        className="min-h-[38px] cursor-pointer items-center justify-center border-0 bg-transparent text-foreground outline-offset-[5px] max-[680px]:min-h-9 max-[680px]:text-[11px]"
        value={currency}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "USD" || value === "TOMAN") {
            setCurrency(value);
          }
        }}
        aria-label="Display currency"
      >
        <option value="USD">USD</option>
        <option value="TOMAN">Toman</option>
      </select>
    </label>
  );
}

function ThemeToggle() {
  const theme = usePreferencesStore((state) => state.theme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <button
      className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-subtle transition duration-150 hover:-translate-y-px hover:bg-raised hover:text-foreground max-[680px]:min-h-[37px] max-[680px]:min-w-[37px]"
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      <ThemeIcon size={17} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <aside
        className="fixed inset-y-0 left-0 z-20 flex w-[84px] flex-col items-center bg-sidebar px-3 py-[22px] max-[680px]:inset-x-0 max-[680px]:inset-y-auto max-[680px]:bottom-0 max-[680px]:h-[72px] max-[680px]:w-full max-[680px]:flex-row max-[680px]:justify-center max-[680px]:border-t max-[680px]:border-border max-[680px]:px-3 max-[680px]:py-2 max-[680px]:pb-[env(safe-area-inset-bottom)]"
        aria-label="Main navigation"
      >
        <Link
          className="inline-flex size-11 items-center justify-center text-foreground max-[680px]:hidden"
          href="/"
          aria-label="Spendly home"
        >
          <span className={brandMarkClasses}>
            <WalletCards size={20} strokeWidth={1.8} />
          </span>
        </Link>

        <nav className="flex w-full flex-1 flex-col items-center gap-3 pt-[68px] max-[680px]:w-full max-[680px]:max-w-[430px] max-[680px]:flex-none max-[680px]:flex-row max-[680px]:justify-around max-[680px]:gap-1 max-[680px]:p-0">
          {navigation.map(({ href, label, Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                className="group relative inline-flex size-[46px] items-center justify-center rounded-[15px] text-sidebar-foreground transition duration-150 hover:-translate-y-px hover:bg-sidebar-hover hover:text-foreground aria-[current=page]:bg-sidebar-active aria-[current=page]:text-sidebar-active-foreground"
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                title={label}
              >
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                <span className="pointer-events-none absolute left-14 z-10 w-max translate-x-[-4px] rounded-lg border border-border bg-raised px-2.5 py-[7px] text-xs text-foreground opacity-0 transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 max-[680px]:hidden">
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div
          className="grid justify-items-center gap-2 pb-[5px] max-[680px]:hidden"
          aria-label="Personal workspace"
        >
          <span className="inline-flex size-[38px] items-center justify-center rounded-full border-2 border-white/35 bg-[linear-gradient(145deg,#f4b29b,#b37cf0_55%,#5fd6c0)] text-xs font-bold text-[#211629]">
            S
          </span>
          <span className="-mt-[17px] ml-[27px] size-[7px] rounded-full border border-sidebar bg-success" />
        </div>
      </aside>

      <div className="ml-[84px] min-h-screen max-[680px]:ml-0 max-[680px]:pb-[72px]">
        <header className="flex min-h-[82px] items-center justify-between gap-[18px] px-6 py-[18px] xl:px-12 max-[680px]:min-h-[72px] max-[680px]:px-[18px] max-[680px]:py-[13px]">
          <div className="flex items-center gap-3">
            <span className={`${brandMarkClasses} hidden max-[680px]:inline-flex`}>
              <WalletCards size={18} strokeWidth={1.8} />
            </span>
            <div>
              <p className="m-0 text-sm font-semibold tracking-[-0.02em] max-[680px]:text-[13px]">
                Spendly
              </p>
              <p className="mt-1 text-[11px] text-muted max-[680px]:hidden">
                Your personal finance space
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <CurrencySelector />
            <ThemeToggle />
          </div>
        </header>

        {/* Waiting for each exit preserves the shell while avoiding overlapping route content. */}
        <AnimatePresence initial={false} mode="wait">
          <motion.main
            key={pathname}
            className="mx-auto w-full max-w-[1680px] px-6 pt-2 pb-10 xl:px-12 max-[680px]:px-[18px] max-[680px]:pt-2 max-[680px]:pb-[30px]"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {children}
          </motion.main>
        </AnimatePresence>
        <footer className="px-6 pb-6 text-[11px] text-muted xl:px-12 max-[680px]:px-[18px] max-[680px]:pb-[14px]">
          Your data stays in this browser.
        </footer>
      </div>
    </div>
  );
}
