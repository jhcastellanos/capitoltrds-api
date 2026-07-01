import Header from "@/components/Header";
import Avatar from "@/components/Avatar";
import { getPoliticians } from "@/lib/capitoltrades";
import { formatUsd, partyLabel, relativeDate } from "@/lib/format";

export const metadata = { title: "Políticos" };
export const revalidate = 300;

export default async function PoliticiansPage() {
  const { politicians, source } = await getPoliticians();

  return (
    <div className="px-4">
      <Header
        title="Políticos"
        subtitle="Ranking por volumen operado (muestra reciente)"
      />

      {source === "fallback" && (
        <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Datos de demostración: la fuente en vivo no está disponible ahora
          mismo.
        </div>
      )}

      <ol className="mt-3 space-y-2">
        {politicians.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-3"
          >
            <span className="w-5 shrink-0 text-center text-sm font-semibold text-slate-500">
              {i + 1}
            </span>
            <Avatar name={p.name} party={p.party} src={p.imageUrl} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-100">{p.name}</p>
              <p className="truncate text-xs text-slate-400">
                {partyLabel[p.party]}
                {p.state ? ` · ${p.state}` : ""} ·{" "}
                {p.chamber === "senate" ? "Senado" : "Cámara"}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-emerald-300">
                {formatUsd(p.totalVolume)}
              </p>
              <p className="text-xs text-slate-500">
                {p.tradeCount} {p.tradeCount === 1 ? "trade" : "trades"} ·{" "}
                {relativeDate(p.lastTradeDate)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
