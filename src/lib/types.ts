export type TxType = "buy" | "sell" | "exchange" | "receive";

export type Party = "democrat" | "republican" | "other";

export type Chamber = "house" | "senate";

export interface Politician {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  party: Party;
  chamber: Chamber;
  state: string | null;
  imageUrl: string | null;
}

export interface Issuer {
  id: string | null;
  name: string;
  ticker: string | null;
  sector: string | null;
  country: string | null;
}

export interface Trade {
  id: string;
  politician: Politician;
  issuer: Issuer;
  assetType: string | null;
  txType: TxType;
  /** Trade execution date (ISO yyyy-mm-dd) */
  txDate: string;
  /** Public disclosure/publication date (ISO yyyy-mm-dd) */
  pubDate: string | null;
  /** Days between execution and disclosure */
  reportingGap: number | null;
  /** Disclosed size range in USD */
  sizeMin: number | null;
  sizeMax: number | null;
  /** Estimated midpoint value in USD */
  value: number | null;
  /** Price per share at trade date, if known */
  price: number | null;
  owner: string | null;
}

export interface TradesResponse {
  trades: Trade[];
  page: number;
  pageSize: number;
  total: number;
  /** Whether data came from the live Capitol Trades source or the offline fallback */
  source: "live" | "fallback";
  fetchedAt: string;
}

export interface TradeQuery {
  page?: number;
  pageSize?: number;
  party?: Party;
  chamber?: Chamber;
  txType?: TxType;
  ticker?: string;
  politician?: string;
  search?: string;
}
