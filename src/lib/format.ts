import type { Party, TxType } from "./types";

export function formatUsd(value: number | null): string {
  if (value == null) return "—";
  if (value >= 1_000_000)
    return `$${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  if (value >= 1_000)
    return `$${(value / 1_000).toFixed(value % 1_000 === 0 ? 0 : 1)}K`;
  return `$${value.toLocaleString("en-US")}`;
}

export function formatRange(min: number | null, max: number | null): string {
  if (min == null && max == null) return "—";
  if (min != null && max != null) return `${formatUsd(min)} – ${formatUsd(max)}`;
  return formatUsd(min ?? max);
}

export function relativeDate(iso: string | null): string {
  if (!iso) return "—";
  const then = new Date(`${iso}T00:00:00Z`).getTime();
  if (Number.isNaN(then)) return iso;
  const days = Math.round((Date.now() - then) / 86_400_000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  if (days < 30) return `hace ${Math.floor(days / 7)} sem`;
  if (days < 365) return `hace ${Math.floor(days / 30)} meses`;
  return `hace ${Math.floor(days / 365)} años`;
}

export const partyLabel: Record<Party, string> = {
  democrat: "Demócrata",
  republican: "Republicano",
  other: "Independiente",
};

export const partyColor: Record<Party, string> = {
  democrat: "text-sky-300 bg-sky-500/15 ring-sky-500/30",
  republican: "text-rose-300 bg-rose-500/15 ring-rose-500/30",
  other: "text-slate-300 bg-slate-500/15 ring-slate-500/30",
};

export const partyDot: Record<Party, string> = {
  democrat: "bg-sky-400",
  republican: "bg-rose-400",
  other: "bg-slate-400",
};

export const txLabel: Record<TxType, string> = {
  buy: "Compra",
  sell: "Venta",
  exchange: "Intercambio",
  receive: "Recibido",
};

export const txStyle: Record<TxType, string> = {
  buy: "text-emerald-300 bg-emerald-500/15 ring-emerald-500/30",
  sell: "text-red-300 bg-red-500/15 ring-red-500/30",
  exchange: "text-amber-300 bg-amber-500/15 ring-amber-500/30",
  receive: "text-violet-300 bg-violet-500/15 ring-violet-500/30",
};

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
