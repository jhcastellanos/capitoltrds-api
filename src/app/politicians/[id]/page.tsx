import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Avatar from "@/components/Avatar";
import TradeRow from "@/components/TradeRow";
import DistributionBars from "@/components/DistributionBars";
import { getPoliticianDetail } from "@/lib/capitoltrades";
import { formatUsd, partyLabel, relativeDate } from "@/lib/format";

export const revalidate = 300;

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const detail = await getPoliticianDetail(id);
  return { title: detail?.politician.name ?? "Político" };
}

export default async function PoliticianPage({ params }: Params) {
  const { id } = await params;
  const detail = await getPoliticianDetail(id);
  if (!detail) notFound();

  const { politician: p, trades, summary, sectors, issuers } = detail;
  const totalOps = summary.buyCount + summary.sellCount;
  const buyPct = totalOps ? Math.round((summary.buyCount / totalOps) * 100) : 0;

  return (
    <div>
      <div className="flex items-center gap-2 px-4 pt-4">
        <Link
          href="/politicians"
          className="flex items-center gap-1 text-sm text-slate-400"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Políticos
        </Link>
      </div>

      <header className="flex items-center gap-4 px-4 pb-4 pt-3">
        <Avatar name={p.name} party={p.party} src={p.imageUrl} size={64} />
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-slate-50">{p.name}</h1>
          <p className="truncate text-sm text-slate-400">
            {partyLabel[p.party]}
            {p.state ? ` · ${p.state}` : ""} ·{" "}
            {p.chamber === "senate" ? "Senado" : "Cámara"}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-2 px-4">
        <Stat label="Trades" value={String(summary.tradeCount)} />
        <Stat label="Empresas" value={String(summary.issuerCount)} />
        <Stat label="Volumen" value={formatUsd(summary.totalVolume)} />
        <Stat
          label="Última operación"
          value={summary.lastTradeDate ?? "—"}
          hint={relativeDate(summary.lastTradeDate)}
        />
      </section>

      {/* Portafolio */}
      <section className="mt-4 px-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-200">
          Portafolio y distribución
        </h2>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
          <p className="mb-2 text-xs font-medium text-slate-400">
            Compras vs. ventas
          </p>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/5">
            <div className="h-full bg-emerald-400" style={{ width: `${buyPct}%` }} />
            <div className="h-full bg-red-400" style={{ width: `${100 - buyPct}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-400">
            <span className="text-emerald-300">
              {summary.buyCount} compras
            </span>
            <span className="text-red-300">{summary.sellCount} ventas</span>
          </div>
        </div>

        <div className="mt-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
          <p className="mb-3 text-xs font-medium text-slate-400">
            Por sector
          </p>
          <DistributionBars slices={sectors} max={5} />
        </div>

        <div className="mt-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
          <p className="mb-3 text-xs font-medium text-slate-400">
            Principales empresas
          </p>
          <DistributionBars slices={issuers} max={5} />
        </div>
      </section>

      {/* Trades recientes */}
      <section className="mt-4 px-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-200">
          Trades recientes
        </h2>
        <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60">
          {trades.map((t) => (
            <TradeRow key={t.id} trade={t} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
      <p className="text-lg font-bold text-slate-50">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
      {hint && <p className="text-[11px] text-slate-600">{hint}</p>}
    </div>
  );
}
