import type {
  Trade,
  TradeQuery,
  TradesResponse,
  Party,
  Chamber,
  TxType,
} from "./types";
import { FALLBACK_TRADES } from "./fallback";

/**
 * Capitol Trades data client.
 *
 * Capitol Trades does not expose a documented public API. Its website is
 * powered by an internal "BFF" JSON endpoint at bff.capitoltrades.com which
 * we consume here. That endpoint is unstable and can return 5xx, so every
 * fetch degrades gracefully to an offline fallback dataset.
 */

const BFF_BASE = process.env.CAPITOL_TRADES_BFF ?? "https://bff.capitoltrades.com";
const FETCH_TIMEOUT_MS = 6000;
const LIVE_BATCH_SIZE = 100;

const BROWSER_HEADERS: Record<string, string> = {
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: "https://www.capitoltrades.com/",
  Origin: "https://www.capitoltrades.com",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
};

function normalizeParty(raw: unknown): Party {
  const v = String(raw ?? "").toLowerCase();
  if (v.startsWith("dem")) return "democrat";
  if (v.startsWith("rep")) return "republican";
  return "other";
}

function normalizeChamber(raw: unknown): Chamber {
  const v = String(raw ?? "").toLowerCase();
  return v.startsWith("sen") ? "senate" : "house";
}

function normalizeTxType(raw: unknown): TxType {
  const v = String(raw ?? "").toLowerCase();
  if (v.includes("sell") || v === "s") return "sell";
  if (v.includes("exch") || v === "e") return "exchange";
  if (v.includes("rec") || v === "r") return "receive";
  return "buy";
}

function num(raw: unknown): number | null {
  const n = typeof raw === "string" ? Number(raw) : (raw as number);
  return Number.isFinite(n) ? (n as number) : null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLiveTrade(item: any, index: number): Trade | null {
  if (!item || typeof item !== "object") return null;

  const pol = item.politician ?? item._politician ?? {};
  const issuer = item.issuer ?? item._issuer ?? {};
  const asset = item.asset ?? item._asset ?? {};

  const firstName = String(pol.firstName ?? pol.first_name ?? "").trim();
  const lastName = String(pol.lastName ?? pol.last_name ?? "").trim();
  const name =
    `${firstName} ${lastName}`.trim() ||
    String(pol.fullName ?? pol.name ?? "Unknown");

  const ticker: string | null =
    issuer.issuerTicker ?? issuer.ticker ?? asset.assetTicker ?? null;

  const sizeRange = Array.isArray(item.sizeRange) ? item.sizeRange : null;

  return {
    id: String(item._txId ?? item.txId ?? item.id ?? `live-${index}`),
    politician: {
      id: String(pol.politicianId ?? pol.id ?? name),
      name,
      firstName,
      lastName,
      party: normalizeParty(pol.party),
      chamber: normalizeChamber(pol.chamber ?? item.chamber),
      state: pol._stateId ?? pol.state ?? null,
      imageUrl:
        pol.politicianId != null
          ? `https://assets.capitoltrades.com/politicians/${pol.politicianId}.jpg`
          : null,
    },
    issuer: {
      id: issuer.issuerId ?? issuer.id ?? ticker,
      name: String(issuer.issuerName ?? issuer.name ?? asset.instrument ?? "Unknown"),
      ticker: ticker ? String(ticker).replace(/:.*$/, "") : null,
      sector: issuer.sector ?? null,
      country: issuer.country ?? issuer._stateId ?? null,
    },
    assetType: asset.assetType ?? item.assetType ?? null,
    txType: normalizeTxType(item.txType ?? item.tx_type),
    txDate: String(item.txDate ?? item.tx_date ?? "").slice(0, 10),
    pubDate: item.pubDate ? String(item.pubDate).slice(0, 10) : null,
    reportingGap: num(item.reportingGap),
    sizeMin: sizeRange ? num(sizeRange[0]) : num(item.sizeRangeLow),
    sizeMax: sizeRange ? num(sizeRange[1]) : num(item.sizeRangeHigh),
    value: num(item.value),
    price: num(item.price),
    owner: item.owner ?? null,
  };
}

async function fetchLiveTrades(): Promise<Trade[] | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const url = `${BFF_BASE}/trades?page=1&pageSize=${LIVE_BATCH_SIZE}&txType=all&sortBy=-txDate`;
    const res = await fetch(url, {
      headers: BROWSER_HEADERS,
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) return null;
    const json = await res.json();
    const rows = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : null;
    if (!rows) return null;
    const mapped = rows
      .map((r: unknown, i: number) => mapLiveTrade(r, i))
      .filter((t: Trade | null): t is Trade => t != null && Boolean(t.txDate));
    return mapped.length ? mapped : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function applyFilters(trades: Trade[], q: TradeQuery): Trade[] {
  let out = trades;
  if (q.party) out = out.filter((t) => t.politician.party === q.party);
  if (q.chamber) out = out.filter((t) => t.politician.chamber === q.chamber);
  if (q.txType) out = out.filter((t) => t.txType === q.txType);
  if (q.ticker) {
    const tk = q.ticker.toUpperCase();
    out = out.filter((t) => t.issuer.ticker?.toUpperCase() === tk);
  }
  if (q.politician) {
    const p = q.politician.toLowerCase();
    out = out.filter((t) => t.politician.name.toLowerCase().includes(p));
  }
  if (q.search) {
    const s = q.search.toLowerCase();
    out = out.filter(
      (t) =>
        t.politician.name.toLowerCase().includes(s) ||
        t.issuer.name.toLowerCase().includes(s) ||
        (t.issuer.ticker?.toLowerCase().includes(s) ?? false),
    );
  }
  return out;
}

export async function getTrades(query: TradeQuery = {}): Promise<TradesResponse> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 20));

  const live = await fetchLiveTrades();
  const source: "live" | "fallback" = live ? "live" : "fallback";
  const all = live ?? FALLBACK_TRADES;

  const filtered = applyFilters(all, query).sort((a, b) =>
    b.txDate.localeCompare(a.txDate),
  );

  const start = (page - 1) * pageSize;
  const trades = filtered.slice(start, start + pageSize);

  return {
    trades,
    page,
    pageSize,
    total: filtered.length,
    source,
    fetchedAt: new Date().toISOString(),
  };
}

export async function getTradeById(id: string): Promise<Trade | null> {
  const { trades } = await getTrades({ pageSize: 50, page: 1 });
  const found = trades.find((t) => t.id === id);
  if (found) return found;
  return FALLBACK_TRADES.find((t) => t.id === id) ?? null;
}

export interface PoliticianSummary {
  id: string;
  name: string;
  party: Party;
  chamber: Chamber;
  state: string | null;
  imageUrl: string | null;
  tradeCount: number;
  lastTradeDate: string;
  totalVolume: number;
}

export async function getPoliticians(): Promise<{
  politicians: PoliticianSummary[];
  source: "live" | "fallback";
}> {
  const { trades: page1, source } = await getTrades({ pageSize: 50, page: 1 });
  const map = new Map<string, PoliticianSummary>();
  for (const t of page1) {
    const key = t.politician.id;
    const existing = map.get(key);
    if (existing) {
      existing.tradeCount += 1;
      existing.totalVolume += t.value ?? 0;
      if (t.txDate > existing.lastTradeDate) existing.lastTradeDate = t.txDate;
    } else {
      map.set(key, {
        id: t.politician.id,
        name: t.politician.name,
        party: t.politician.party,
        chamber: t.politician.chamber,
        state: t.politician.state,
        imageUrl: t.politician.imageUrl,
        tradeCount: 1,
        lastTradeDate: t.txDate,
        totalVolume: t.value ?? 0,
      });
    }
  }
  const politicians = [...map.values()].sort(
    (a, b) => b.totalVolume - a.totalVolume,
  );
  return { politicians, source };
}
