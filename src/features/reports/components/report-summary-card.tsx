import type { LucideIcon } from "lucide-react";

export function SummaryCard({
  label,
  value,
  Icon,
}: {
  label: string;
  value: string;
  Icon: LucideIcon;
}) {
  return (
    <section className="min-w-0 rounded-[20px] border border-border bg-surface p-4 shadow-panel">
      <p className="m-0 flex items-center gap-1.5 text-[11px] text-muted">
        <Icon className="size-3.5 text-accent" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-2 mb-0 truncate text-lg font-semibold tracking-[-0.04em]">
        {value}
      </p>
    </section>
  );
}
