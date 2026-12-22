import { PieChart } from "lucide-react";

export function ChartPlaceholder() {
  return (
    <div
      className="grid min-h-[185px] place-items-center rounded-2xl border border-dashed border-border px-4 text-center text-xs text-muted"
      aria-live="polite"
    >
      Loading your saved data…
    </div>
  );
}

export function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="grid min-h-[185px] place-items-center rounded-2xl border border-dashed border-border px-5 py-7 text-center">
      <div>
        <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-accent/10 text-accent">
          <PieChart size={19} aria-hidden="true" />
        </span>
        <p className="mt-3 mb-0 text-xs font-medium">Nothing to chart yet</p>
        <p className="mt-1.5 mb-0 max-w-[270px] text-[11px] leading-relaxed text-muted">
          {message}
        </p>
      </div>
    </div>
  );
}
