import Link from "next/link";
import Avatar from "./Avatar";
import type { Trade } from "@/lib/types";
import { formatRange, txLabel, txStyle, partyLabel } from "@/lib/format";

/** Trade row for an issuer detail view: highlights the politician who traded. */
export default function PoliticianTradeRow({ trade }: { trade: Trade }) {
  const t = trade;
  return (
    <Link
      href={`/politicians/${t.politician.id}`}
      className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-white/5"
    >
      <Avatar
        name={t.politician.name}
        party={t.politician.party}
        src={t.politician.imageUrl}
        size={36}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-100">
          {t.politician.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-500">
          {partyLabel[t.politician.party]} · Operado {t.txDate}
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
    </Link>
  );
}
