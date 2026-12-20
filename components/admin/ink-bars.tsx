export function InkBars({ ink }: { ink: Record<string, unknown> | null | undefined }) {
  const entries = Object.entries(ink ?? {}).filter(([, v]) => typeof v === "number" || (typeof v === "string" && v !== ""));
  if (entries.length === 0) return <span className="text-xs text-gray-500">Ink: unknown</span>;
  return (
    <div className="space-y-1">
      {entries.slice(0, 4).map(([name, raw]) => {
        const value = Math.max(0, Math.min(100, Number(raw)));
        const known = Number.isFinite(value);
        return (
          <div key={name} className="flex items-center gap-2 text-xs">
            <span className="w-14 truncate capitalize text-gray-500">{name.replaceAll("_", " ")}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-100">
              {known && (
                <span
                  className={`block h-full rounded-full ${value < 15 ? "bg-clay-500" : value < 40 ? "bg-amber-500" : "bg-brand-500"}`}
                  style={{ width: `${value}%` }}
                />
              )}
            </span>
            <span className="w-8 text-right tabular-nums text-gray-600">{known ? `${Math.round(value)}%` : "?"}</span>
          </div>
        );
      })}
    </div>
  );
}
