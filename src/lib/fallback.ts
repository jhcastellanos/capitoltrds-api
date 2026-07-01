import type { Trade, TxType, Party, Chamber } from "./types";

/**
 * Offline fallback dataset. Used when the live Capitol Trades source is
 * unavailable (it is an internal endpoint and occasionally returns 5xx).
 * Values are representative and shaped exactly like the normalized `Trade`.
 */

interface Seed {
  first: string;
  last: string;
  party: Party;
  chamber: Chamber;
  state: string;
  ticker: string;
  issuer: string;
  sector: string;
  txType: TxType;
  sizeMin: number;
  sizeMax: number;
  price: number | null;
  daysAgo: number;
  gap: number;
  owner: string;
}

const SEEDS: Seed[] = [
  { first: "Nancy", last: "Pelosi", party: "democrat", chamber: "house", state: "CA", ticker: "NVDA", issuer: "NVIDIA Corp", sector: "Technology", txType: "buy", sizeMin: 1_000_000, sizeMax: 5_000_000, price: 128.4, daysAgo: 3, gap: 28, owner: "spouse" },
  { first: "Nancy", last: "Pelosi", party: "democrat", chamber: "house", state: "CA", ticker: "AAPL", issuer: "Apple Inc", sector: "Technology", txType: "sell", sizeMin: 500_001, sizeMax: 1_000_000, price: 224.1, daysAgo: 9, gap: 31, owner: "spouse" },
  { first: "Marjorie", last: "Taylor Greene", party: "republican", chamber: "house", state: "GA", ticker: "PLTR", issuer: "Palantir Technologies", sector: "Technology", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 41.9, daysAgo: 5, gap: 12, owner: "self" },
  { first: "Ro", last: "Khanna", party: "democrat", chamber: "house", state: "CA", ticker: "MSFT", issuer: "Microsoft Corp", sector: "Technology", txType: "buy", sizeMin: 1_001, sizeMax: 15_000, price: 419.6, daysAgo: 2, gap: 8, owner: "child" },
  { first: "Tommy", last: "Tuberville", party: "republican", chamber: "senate", state: "AL", ticker: "XOM", issuer: "Exxon Mobil Corp", sector: "Energy", txType: "buy", sizeMin: 50_001, sizeMax: 100_000, price: 112.3, daysAgo: 6, gap: 40, owner: "self" },
  { first: "Josh", last: "Gottheimer", party: "democrat", chamber: "house", state: "NJ", ticker: "AMZN", issuer: "Amazon.com Inc", sector: "Consumer Cyclical", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 186.2, daysAgo: 4, gap: 15, owner: "self" },
  { first: "Michael", last: "McCaul", party: "republican", chamber: "house", state: "TX", ticker: "GOOGL", issuer: "Alphabet Inc", sector: "Communication Services", txType: "sell", sizeMin: 250_001, sizeMax: 500_000, price: 168.9, daysAgo: 11, gap: 33, owner: "spouse" },
  { first: "Dan", last: "Crenshaw", party: "republican", chamber: "house", state: "TX", ticker: "TSLA", issuer: "Tesla Inc", sector: "Consumer Cyclical", txType: "buy", sizeMin: 1_001, sizeMax: 15_000, price: 248.5, daysAgo: 7, gap: 19, owner: "self" },
  { first: "Sheldon", last: "Whitehouse", party: "democrat", chamber: "senate", state: "RI", ticker: "JNJ", issuer: "Johnson & Johnson", sector: "Healthcare", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 152.7, daysAgo: 13, gap: 25, owner: "spouse" },
  { first: "Rick", last: "Scott", party: "republican", chamber: "senate", state: "FL", ticker: "META", issuer: "Meta Platforms Inc", sector: "Communication Services", txType: "buy", sizeMin: 100_001, sizeMax: 250_000, price: 563.1, daysAgo: 1, gap: 5, owner: "self" },
  { first: "Debbie", last: "Wasserman Schultz", party: "democrat", chamber: "house", state: "FL", ticker: "DIS", issuer: "Walt Disney Co", sector: "Communication Services", txType: "sell", sizeMin: 1_001, sizeMax: 15_000, price: 96.4, daysAgo: 8, gap: 22, owner: "self" },
  { first: "John", last: "Boozman", party: "republican", chamber: "senate", state: "AR", ticker: "JPM", issuer: "JPMorgan Chase & Co", sector: "Financial Services", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 238.8, daysAgo: 10, gap: 36, owner: "spouse" },
  { first: "Kathy", last: "Manning", party: "democrat", chamber: "house", state: "NC", ticker: "AMD", issuer: "Advanced Micro Devices", sector: "Technology", txType: "buy", sizeMin: 50_001, sizeMax: 100_000, price: 138.2, daysAgo: 12, gap: 18, owner: "self" },
  { first: "Markwayne", last: "Mullin", party: "republican", chamber: "senate", state: "OK", ticker: "COIN", issuer: "Coinbase Global Inc", sector: "Financial Services", txType: "buy", sizeMin: 1_001, sizeMax: 15_000, price: 271.5, daysAgo: 14, gap: 41, owner: "self" },
  { first: "Susie", last: "Lee", party: "democrat", chamber: "house", state: "NV", ticker: "COST", issuer: "Costco Wholesale Corp", sector: "Consumer Defensive", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 902.3, daysAgo: 15, gap: 27, owner: "spouse" },
  { first: "Katie", last: "Britt", party: "republican", chamber: "senate", state: "AL", ticker: "LMT", issuer: "Lockheed Martin Corp", sector: "Industrials", txType: "buy", sizeMin: 50_001, sizeMax: 100_000, price: 512.7, daysAgo: 16, gap: 30, owner: "self" },
  { first: "Gilbert", last: "Cisneros", party: "democrat", chamber: "house", state: "CA", ticker: "BAC", issuer: "Bank of America Corp", sector: "Financial Services", txType: "sell", sizeMin: 250_001, sizeMax: 500_000, price: 44.1, daysAgo: 18, gap: 24, owner: "self" },
  { first: "Bill", last: "Hagerty", party: "republican", chamber: "senate", state: "TN", ticker: "CVX", issuer: "Chevron Corp", sector: "Energy", txType: "buy", sizeMin: 100_001, sizeMax: 250_000, price: 158.9, daysAgo: 19, gap: 38, owner: "spouse" },
  { first: "Earl", last: "Blumenauer", party: "democrat", chamber: "house", state: "OR", ticker: "PFE", issuer: "Pfizer Inc", sector: "Healthcare", txType: "buy", sizeMin: 1_001, sizeMax: 15_000, price: 25.6, daysAgo: 20, gap: 16, owner: "self" },
  { first: "Roger", last: "Marshall", party: "republican", chamber: "senate", state: "KS", ticker: "UNH", issuer: "UnitedHealth Group Inc", sector: "Healthcare", txType: "buy", sizeMin: 15_001, sizeMax: 50_000, price: 587.4, daysAgo: 22, gap: 29, owner: "self" },
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function politicianId(first: string, last: string): string {
  return `${first}-${last}`.toLowerCase().replace(/[^a-z]+/g, "-");
}

export const FALLBACK_TRADES: Trade[] = SEEDS.map((s, i) => {
  const value = Math.round((s.sizeMin + s.sizeMax) / 2);
  return {
    id: `fb-${i + 1}`,
    politician: {
      id: politicianId(s.first, s.last),
      name: `${s.first} ${s.last}`,
      firstName: s.first,
      lastName: s.last,
      party: s.party,
      chamber: s.chamber,
      state: s.state,
      imageUrl: null,
    },
    issuer: {
      id: s.ticker,
      name: s.issuer,
      ticker: s.ticker,
      sector: s.sector,
      country: "US",
    },
    assetType: "stock",
    txType: s.txType,
    txDate: isoDaysAgo(s.daysAgo),
    pubDate: isoDaysAgo(Math.max(0, s.daysAgo - s.gap < 0 ? 0 : s.daysAgo - s.gap)),
    reportingGap: s.gap,
    sizeMin: s.sizeMin,
    sizeMax: s.sizeMax,
    value,
    price: s.price,
    owner: s.owner,
  };
});
