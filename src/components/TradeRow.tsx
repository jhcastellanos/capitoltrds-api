import Link from "next/link";
import type { Trade } from "@/lib/types";
import { formatRange, txLabel, txStyle } from "@/lib/format";

/** Compact trade row for a single politician's detail view (no politician info). */
export default function TradeRow({ trade }: { trade: Trade }) {
  const t = trade;

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {t.issuer.ticker && (
            <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
              {t.issuer.ticker}
            </span>
          )}
          <span className="truncate text-sm text-slate-200">
            {t.issuer.name}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          Operado {t.txDate}
          {t.reportingGap != null ? ` · declarado a los ${t.reportingGap}d` : ""}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${txStyle[t.txType]}`}
        >
          {txLabel[t.txType]}
        </span>
        <p className="mt-1 text-xs font-medium text-slate-300">
          {formatRange(t.sizeMin, t.sizeMax)}
        </p>
      </div>
    </>
  );

  if (t.issuer.ticker) {
    return (
      <Link
        href={`/issuers/${t.issuer.ticker}`}
        className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-white/5"
      >
        {content}
      </Link>
    );
  }

  return <div className="flex items-center gap-3 px-4 py-3">{content}</div>;
}
