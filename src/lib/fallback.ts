import type { Trade, TxType, Party, Chamber } from "./types";

/**
 * Offline fallback dataset. Used when the live Capitol Trades source is
 * unavailable (it is an internal endpoint and occasionally returns 5xx).
 *
 * The data is generated deterministically so every build is stable, while
 * giving each politician a full multi-trade history across issuers and
 * sectors — enough to exercise the "all trades + portfolio distribution"
 * views the way the live data would.
 */

interface IssuerSeed {
  ticker: string;
  name: string;
  sector: string;
}

const ISSUERS: IssuerSeed[] = [
  { ticker: "NVDA", name: "NVIDIA Corp", sector: "Tecnología" },
  { ticker: "AAPL", name: "Apple Inc", sector: "Tecnología" },
  { ticker: "MSFT", name: "Microsoft Corp", sector: "Tecnología" },
  { ticker: "AMD", name: "Advanced Micro Devices", sector: "Tecnología" },
  { ticker: "PLTR", name: "Palantir Technologies", sector: "Tecnología" },
  { ticker: "GOOGL", name: "Alphabet Inc", sector: "Comunicaciones" },
  { ticker: "META", name: "Meta Platforms Inc", sector: "Comunicaciones" },
  { ticker: "DIS", name: "Walt Disney Co", sector: "Comunicaciones" },
  { ticker: "AMZN", name: "Amazon.com Inc", sector: "Consumo discrecional" },
  { ticker: "TSLA", name: "Tesla Inc", sector: "Consumo discrecional" },
  { ticker: "COST", name: "Costco Wholesale", sector: "Consumo básico" },
  { ticker: "JPM", name: "JPMorgan Chase & Co", sector: "Financiero" },
  { ticker: "BAC", name: "Bank of America", sector: "Financiero" },
  { ticker: "COIN", name: "Coinbase Global", sector: "Financiero" },
  { ticker: "XOM", name: "Exxon Mobil Corp", sector: "Energía" },
  { ticker: "CVX", name: "Chevron Corp", sector: "Energía" },
  { ticker: "JNJ", name: "Johnson & Johnson", sector: "Salud" },
  { ticker: "UNH", name: "UnitedHealth Group", sector: "Salud" },
  { ticker: "PFE", name: "Pfizer Inc", sector: "Salud" },
  { ticker: "LMT", name: "Lockheed Martin", sector: "Industrial" },
];

interface PolSeed {
  first: string;
  last: string;
  party: Party;
  chamber: Chamber;
  state: string;
  trades: number;
}

const POLITICIANS: PolSeed[] = [
  { first: "Nancy", last: "Pelosi", party: "democrat", chamber: "house", state: "CA", trades: 43 },
  { first: "Tommy", last: "Tuberville", party: "republican", chamber: "senate", state: "AL", trades: 31 },
  { first: "Ro", last: "Khanna", party: "democrat", chamber: "house", state: "CA", trades: 28 },
  { first: "Josh", last: "Gottheimer", party: "democrat", chamber: "house", state: "NJ", trades: 24 },
  { first: "Dan", last: "Crenshaw", party: "republican", chamber: "house", state: "TX", trades: 19 },
  { first: "Marjorie", last: "Taylor Greene", party: "republican", chamber: "house", state: "GA", trades: 17 },
  { first: "Michael", last: "McCaul", party: "republican", chamber: "house", state: "TX", trades: 22 },
  { first: "Sheldon", last: "Whitehouse", party: "democrat", chamber: "senate", state: "RI", trades: 14 },
  { first: "Rick", last: "Scott", party: "republican", chamber: "senate", state: "FL", trades: 12 },
  { first: "Katie", last: "Britt", party: "republican", chamber: "senate", state: "AL", trades: 10 },
  { first: "Debbie", last: "Wasserman Schultz", party: "democrat", chamber: "house", state: "FL", trades: 9 },
  { first: "Markwayne", last: "Mullin", party: "republican", chamber: "senate", state: "OK", trades: 8 },
];

const SIZE_BUCKETS: [number, number][] = [
  [1_001, 15_000],
  [15_001, 50_000],
  [50_001, 100_000],
  [100_001, 250_000],
  [250_001, 500_000],
  [500_001, 1_000_000],
  [1_000_001, 5_000_000],
  [5_000_001, 25_000_000],
];

const TX_TYPES: TxType[] = ["buy", "buy", "buy", "sell", "sell", "exchange"];

/** Deterministic PRNG (mulberry32) so the dataset is identical across builds. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function slug(first: string, last: string): string {
  return `${first}-${last}`.toLowerCase().replace(/[^a-z]+/g, "-");
}

function generate(): Trade[] {
  const rng = mulberry32(20260701);
  const pick = <T>(arr: T[]) => arr[Math.floor(rng() * arr.length)];
  const out: Trade[] = [];
  let n = 0;

  for (const p of POLITICIANS) {
    const id = slug(p.first, p.last);
    // Give each politician a stable "favourite" issuer they trade often.
    const favourite = ISSUERS[Math.floor(rng() * ISSUERS.length)];

    for (let i = 0; i < p.trades; i++) {
      const issuer = rng() < 0.35 ? favourite : pick(ISSUERS);
      const txType = pick(TX_TYPES);
      const [sizeMin, sizeMax] = pick(SIZE_BUCKETS);
      const value = Math.round((sizeMin + sizeMax) / 2);
      const daysAgo = 2 + Math.floor(rng() * 900);
      const gap = 3 + Math.floor(rng() * 42);
      const price = Math.round((10 + rng() * 900) * 100) / 100;

      out.push({
        id: `fb-${++n}`,
        politician: {
          id,
          name: `${p.first} ${p.last}`,
          firstName: p.first,
          lastName: p.last,
          party: p.party,
          chamber: p.chamber,
          state: p.state,
          imageUrl: null,
        },
        issuer: {
          id: issuer.ticker,
          name: issuer.name,
          ticker: issuer.ticker,
          sector: issuer.sector,
          country: "US",
        },
        assetType: "stock",
        txType,
        txDate: isoDaysAgo(daysAgo),
        pubDate: isoDaysAgo(Math.max(0, daysAgo - gap)),
        reportingGap: gap,
        sizeMin,
        sizeMax,
        value,
        price,
        owner: pick(["self", "spouse", "joint", "child"]),
      });
    }
  }

  return out.sort((a, b) => b.txDate.localeCompare(a.txDate));
}

export const FALLBACK_TRADES: Trade[] = generate();
