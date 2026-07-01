import type { DistributionSlice } from "@/lib/capitoltrades";
import { formatUsd } from "@/lib/format";

const COLORS = [
  "bg-emerald-400",
  "bg-sky-400",
  "bg-violet-400",
  "bg-amber-400",
  "bg-rose-400",
  "bg-teal-400",
  "bg-fuchsia-400",
  "bg-slate-400",
];

export default function DistributionBars({
  slices,
  max = 5,
  showVolume = true,
}: {
  slices: DistributionSlice[];
  max?: number;
  showVolume?: boolean;
}) {
  if (slices.length === 0) {
    return <p className="text-xs text-slate-500">Sin datos suficientes.</p>;
  }

  const top = slices.slice(0, max);
  const rest = slices.slice(max);
  const restPct = Math.round(rest.reduce((s, x) => s + x.pct, 0) * 10) / 10;
  const restVol = rest.reduce((s, x) => s + x.volume, 0);

  const rows = [...top];

  return (
    <div className="space-y-2.5">
      {rows.map((s, i) => (
        <div key={s.key}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 truncate text-slate-300">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${COLORS[i % COLORS.length]}`} />
              <span className="truncate">{s.label}</span>
            </span>
            <span className="shrink-0 pl-2 text-slate-400">
              {showVolume && s.volume > 0 ? `${formatUsd(s.volume)} · ` : ""}
              {s.pct}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
            <div
              className={`h-full rounded-full ${COLORS[i % COLORS.length]}`}
              style={{ width: `${Math.max(2, s.pct)}%` }}
            />
          </div>
        </div>
      ))}

      {rest.length > 0 && (
        <div className="flex items-center justify-between pt-0.5 text-xs text-slate-500">
          <span>+{rest.length} más</span>
          <span>
            {showVolume && restVol > 0 ? `${formatUsd(restVol)} · ` : ""}
            {restPct}%
          </span>
        </div>
      )}
    </div>
  );
}
