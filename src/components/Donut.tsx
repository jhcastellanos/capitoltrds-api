import type { DistributionSlice } from "@/lib/capitoltrades";
import { formatUsd } from "@/lib/format";

const COLORS = [
  "#34d399", // emerald
  "#38bdf8", // sky
  "#a78bfa", // violet
  "#fbbf24", // amber
  "#fb7185", // rose
  "#2dd4bf", // teal
  "#e879f9", // fuchsia
  "#94a3b8", // slate
];

export default function Donut({
  slices,
  max = 4,
}: {
  slices: DistributionSlice[];
  max?: number;
}) {
  if (slices.length === 0) {
    return <p className="text-xs text-slate-500">Sin datos suficientes.</p>;
  }

  const top = slices.slice(0, max);
  const rest = slices.slice(max);
  const restPct =
    Math.round(rest.reduce((s, x) => s + x.pct, 0) * 10) / 10;
  const restVol = rest.reduce((s, x) => s + x.volume, 0);
  const restCount = rest.reduce((s, x) => s + x.count, 0);

  const segments = [
    ...top.map((s, i) => ({
      pct: s.pct,
      color: COLORS[i % COLORS.length],
      label: s.label,
      volume: s.volume,
      count: s.count,
    })),
    ...(rest.length
      ? [
          {
            pct: restPct,
            color: "#475569",
            label: `Otros (${rest.length})`,
            volume: restVol,
            count: restCount,
          },
        ]
      : []),
  ];

  let offset = 25; // start at 12 o'clock
  const R = 15.915;

  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 36 36" className="h-20 w-20 shrink-0 -rotate-0">
        <circle
          cx="18"
          cy="18"
          r={R}
          fill="none"
          stroke="#1e293b"
          strokeWidth="4"
        />
        {segments.map((seg, i) => {
          const dash = Math.max(0, seg.pct);
          const el = (
            <circle
              key={i}
              cx="18"
              cy="18"
              r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth="4"
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeDashoffset={offset}
            />
          );
          offset -= dash;
          return el;
        })}
      </svg>

      <ul className="min-w-0 flex-1 space-y-1.5">
        {segments.map((seg, i) => (
          <li key={i} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: seg.color }}
            />
            <span className="truncate text-slate-300">{seg.label}</span>
            <span className="ml-auto shrink-0 text-slate-500">
              {seg.volume > 0 ? formatUsd(seg.volume) : `${seg.count}`} ·{" "}
              {seg.pct}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
