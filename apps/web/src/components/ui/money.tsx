import { cn, formatIDR, formatIDRCompact } from "@/lib/utils";

export function MoneyAmount({
  amount,
  className,
  compactClassName,
  fullClassName,
}: {
  amount: number;
  className?: string;
  compactClassName?: string;
  fullClassName?: string;
}) {
  return (
    <span className={cn("inline-block max-w-full", className)}>
      <span className={cn("truncate tabular-nums sm:hidden", compactClassName)}>
        {formatIDRCompact(amount)}
      </span>
      <span className={cn("hidden truncate tabular-nums sm:inline", fullClassName)}>
        {formatIDR(amount)}
      </span>
    </span>
  );
}

export function StatTile({
  label,
  amount,
  value,
  change,
  icon,
  accent = "emerald",
  className,
}: {
  label: string;
  amount?: number;
  value?: string;
  change?: string;
  icon?: React.ReactNode;
  accent?: "emerald" | "blue" | "amber" | "violet" | "slate";
  className?: string;
}) {
  const accents = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:p-4",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 sm:text-xs sm:normal-case sm:tracking-normal">
            {label}
          </p>
          <p className="mt-1 text-lg font-bold leading-tight text-slate-900 sm:text-xl lg:text-2xl">
            {amount !== undefined ? (
              <MoneyAmount amount={amount} className="block w-full" />
            ) : (
              <span className="truncate">{value}</span>
            )}
          </p>
          {change && (
            <p className="mt-1 truncate text-[11px] font-medium text-slate-500 sm:text-xs">{change}</p>
          )}
        </div>
        {icon && (
          <div className={cn("shrink-0 rounded-xl p-2 sm:p-2.5", accents[accent])}>{icon}</div>
        )}
      </div>
    </div>
  );
}

export function CashFlowRow({
  label,
  amount,
  variant,
  icon,
}: {
  label: string;
  amount: number;
  variant: "income" | "expense" | "neutral";
  icon: React.ReactNode;
}) {
  const styles = {
    income: "bg-emerald-50 ring-emerald-100 text-emerald-700",
    expense: "bg-red-50 ring-red-100 text-red-600",
    neutral: "bg-slate-50 ring-slate-200 text-slate-900",
  };

  return (
    <div className={cn("flex items-center justify-between gap-3 rounded-xl p-3.5 ring-1 sm:p-4", styles[variant])}>
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70">
          {icon}
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="shrink-0 text-right text-sm font-bold sm:text-base">
        <MoneyAmount amount={amount} />
      </p>
    </div>
  );
}
