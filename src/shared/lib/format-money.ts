import type { Currency } from "@/shared/types/currency";

/**
 * Formats a stored numeric amount using the active display currency without changing the underlying value.
 */
export function formatMoney(amount: number, currency: Currency) {
  if (currency === "TOMAN") {
    return `${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(amount)} toman`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}
