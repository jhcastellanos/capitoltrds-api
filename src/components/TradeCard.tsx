import Avatar from "./Avatar";
import type { Trade } from "@/lib/types";
import {
  formatRange,
  relativeDate,
  txLabel,
  txStyle,
  partyLabel,
} from "@/lib/format";

export default function TradeCard({ trade }: { trade: Trade }) {
  const t = trade;
  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
      <div className="flex items-start gap-3">
        <Avatar
          name={t.politician.name}
          party={t.politician.party}
          src={t.politician.imageUrl}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-semibold text-slate-100">
              {t.politician.name}
            </p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${txStyle[t.txType]}`}
            >
              {txLabel[t.txType]}
            </span>
          </div>
          <p className="truncate text-xs text-slate-400">
            {partyLabel[t.politician.party]}
            {t.politician.state ? ` · ${t.politician.state}` : ""} ·{" "}
            {t.politician.chamber === "senate" ? "Senado" : "Cámara"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {t.issuer.ticker && (
              <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-sm font-semibold text-emerald-300">
                {t.issuer.ticker}
              </span>
            )}
            <span className="truncate text-sm text-slate-300">
              {t.issuer.name}
            </span>
          </div>
          {t.issuer.sector && (
            <p className="mt-1 truncate text-xs text-slate-500">
              {t.issuer.sector}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-slate-100">
            {formatRange(t.sizeMin, t.sizeMax)}
          </p>
          <p className="text-xs text-slate-500">{relativeDate(t.txDate)}</p>
        </div>
      </div>
    </article>
  );
}
