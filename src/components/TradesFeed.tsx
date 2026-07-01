"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TradeCard from "./TradeCard";
import type { Trade, TradesResponse, TxType, Party } from "@/lib/types";

type TxFilter = "all" | TxType;
type PartyFilter = "all" | Party;

const TX_FILTERS: { id: TxFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "buy", label: "Compras" },
  { id: "sell", label: "Ventas" },
];

const PARTY_FILTERS: { id: PartyFilter; label: string }[] = [
  { id: "all", label: "Ambos partidos" },
  { id: "democrat", label: "Demócratas" },
  { id: "republican", label: "Republicanos" },
];

const PAGE_SIZE = 12;

export default function TradesFeed() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [source, setSource] = useState<"live" | "fallback" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [tx, setTx] = useState<TxFilter>("all");
  const [party, setParty] = useState<PartyFilter>("all");

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  const buildUrl = useCallback(
    (p: number) => {
      const params = new URLSearchParams({
        page: String(p),
        pageSize: String(PAGE_SIZE),
      });
      if (tx !== "all") params.set("txType", tx);
      if (party !== "all") params.set("party", party);
      if (debounced) params.set("search", debounced);
      return `/api/trades?${params.toString()}`;
    },
    [tx, party, debounced],
  );

  const load = useCallback(
    async (p: number, replace: boolean) => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(buildUrl(p));
        if (!res.ok) throw new Error("bad response");
        const data: TradesResponse = await res.json();
        setSource(data.source);
        setTotal(data.total);
        setPage(data.page);
        setTrades((prev) =>
          replace ? data.trades : [...prev, ...data.trades],
        );
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [buildUrl],
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const hasMore = trades.length < total;
  const firstLoad = loading && trades.length === 0;

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-4 bg-slate-950/85 px-4 pb-3 pt-1 backdrop-blur">
        <SearchInput value={search} onChange={setSearch} />
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {TX_FILTERS.map((f) => (
            <Chip key={f.id} active={tx === f.id} onClick={() => setTx(f.id)}>
              {f.label}
            </Chip>
          ))}
          <span className="my-1 w-px shrink-0 bg-white/10" />
          {PARTY_FILTERS.map((f) => (
            <Chip
              key={f.id}
              active={party === f.id}
              onClick={() => setParty(f.id)}
            >
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {source === "fallback" && (
        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Mostrando datos de demostración: la fuente en vivo de Capitol Trades
          no está disponible ahora mismo.
        </div>
      )}

      <div className="mt-3 space-y-3">
        {firstLoad && <SkeletonList />}

        {!firstLoad && trades.length === 0 && !error && (
          <EmptyState />
        )}

        {error && trades.length === 0 && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-200">
            No se pudieron cargar los trades. Revisa tu conexión e inténtalo de
            nuevo.
          </div>
        )}

        {trades.map((t) => (
          <TradeCard key={t.id} trade={t} />
        ))}
      </div>

      {hasMore && !firstLoad && (
        <button
          onClick={() => load(page + 1, false)}
          disabled={loading}
          className="mt-4 w-full rounded-xl border border-white/10 bg-slate-900/60 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Cargando…" : "Cargar más"}
        </button>
      )}
    </div>
  );
}

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4-4" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="search"
        placeholder="Buscar político, empresa o ticker…"
        className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
      />
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 transition-colors ${
        active
          ? "bg-emerald-500 text-slate-950 ring-emerald-500"
          : "bg-slate-900/60 text-slate-300 ring-white/10 hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

function SkeletonList() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-2xl border border-white/5 bg-slate-900/40"
        />
      ))}
    </>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-center">
      <p className="text-sm text-slate-300">Sin resultados</p>
      <p className="mt-1 text-xs text-slate-500">
        Prueba con otro filtro o término de búsqueda.
      </p>
    </div>
  );
}
