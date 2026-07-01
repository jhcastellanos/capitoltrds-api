import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PoliticianTradeRow from "@/components/PoliticianTradeRow";
import Donut from "@/components/Donut";
import { getIssuerDetail } from "@/lib/capitoltrades";
import { formatUsd, relativeDate } from "@/lib/format";

export const revalidate = 300;

type Params = { params: Promise<{ ticker: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ticker } = await params;
  const detail = await getIssuerDetail(ticker);
  return {
    title: detail ? `${detail.issuer.ticker ?? detail.issuer.name}` : "Empresa",
  };
}

export default async function IssuerPage({ params }: Params) {
  const { ticker } = await params;
  const detail = await getIssuerDetail(ticker);
  if (!detail) notFound();

  const { issuer, trades, summary, politicians, parties, source } = detail;
  const totalOps = summary.buyCount + summary.sellCount;
  const buyPct = totalOps ? Math.round((summary.buyCount / totalOps) * 100) : 0;

  return (
    <div>
      <div className="flex items-center gap-2 px-4 pt-4">
        <Link href="/" className="flex items-center gap-1 text-sm text-slate-400">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Trades
        </Link>
      </div>

      {/* Cabecera */}
      <header className="flex items-center gap-4 px-4 pb-4 pt-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 font-mono text-lg font-bold text-emerald-300 ring-1 ring-emerald-500/30">
          {(issuer.ticker ?? issuer.name).slice(0, 4)}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-slate-50">
            {issuer.name}
          </h1>
          <p className="truncate text-sm text-slate-400">
            {issuer.ticker ? `${issuer.ticker}` : ""}
            {issuer.sector ? ` · ${issuer.sector}` : ""}
          </p>
          {summary.lastTradeDate && (
            <p className="mt-0.5 text-xs text-slate-500">
              Última operación: {summary.lastTradeDate} (
              {relativeDate(summary.lastTradeDate)})
            </p>
          )}
        </div>
      </header>

      {source === "fallback" && (
        <div className="mx-4 mb-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Datos de demostración: la fuente en vivo de Capitol Trades no está
          disponible ahora mismo.
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-2 gap-2 px-4">
        <Stat label="Trades" value={String(summary.tradeCount)} />
        <Stat label="Políticos" value={String(summary.politicianCount)} />
        <Stat label="Volumen" value={formatUsd(summary.totalVolume)} />
        <Stat
          label="Compras / Ventas"
          value={`${summary.buyCount} / ${summary.sellCount}`}
        />
      </section>

      {/* Distribución */}
      <section className="mt-4 px-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-200">
          Distribución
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
            <span className="text-emerald-300">{summary.buyCount} compras</span>
            <span className="text-red-300">{summary.sellCount} ventas</span>
          </div>
        </div>

        <div className="mt-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
          <p className="mb-3 text-xs font-medium text-slate-400">Por partido</p>
          <Donut slices={parties} max={3} />
        </div>

        <div className="mt-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
          <p className="mb-3 text-xs font-medium text-slate-400">
            Políticos más activos
          </p>
          <Donut slices={politicians} max={5} />
        </div>
      </section>

      {/* Trades */}
      <section className="mt-4 px-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            Todos los trades
          </h2>
          <span className="text-xs text-slate-500">
            {summary.tradeCount} · por fecha
          </span>
        </div>
        <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60">
          {trades.map((t) => (
            <PoliticianTradeRow key={t.id} trade={t} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
      <p className="text-xl font-bold text-slate-50">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}
