"use client";

import { useSyncExternalStore } from "react";
import { getMonthKey } from "@/features/transactions/model/transaction-period";

const getServerSnapshot = () => "";
const getClientSnapshot = () => getMonthKey(new Date());

function subscribe(onStoreChange: () => void) {
  let midnightTimer: number | undefined;

  const notifyIfMonthChanged = () => onStoreChange();

  const scheduleMidnightRefresh = () => {
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);
    const delay = Math.max(1, nextMidnight.getTime() - now.getTime());

    midnightTimer = window.setTimeout(() => {
      onStoreChange();
      scheduleMidnightRefresh();
    }, delay);
  };

  const handleVisibility = () => {
    if (document.visibilityState === "visible") notifyIfMonthChanged();
  };

  window.addEventListener("focus", notifyIfMonthChanged);
  document.addEventListener("visibilitychange", handleVisibility);
  scheduleMidnightRefresh();

  return () => {
    window.removeEventListener("focus", notifyIfMonthChanged);
    document.removeEventListener("visibilitychange", handleVisibility);
    if (midnightTimer !== undefined) window.clearTimeout(midnightTimer);
  };
}

/**
 * Provides a hydration-safe current-month key for components that depend on the browser's calendar date.
 */
export function useCurrentMonth() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
