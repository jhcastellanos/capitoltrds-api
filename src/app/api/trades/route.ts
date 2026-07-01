import { NextResponse } from "next/server";
import { getTrades } from "@/lib/capitoltrades";
import type { TradeQuery, Party, Chamber, TxType } from "@/lib/types";

export const revalidate = 300;

const PARTIES: Party[] = ["democrat", "republican", "other"];
const CHAMBERS: Chamber[] = ["house", "senate"];
const TX_TYPES: TxType[] = ["buy", "sell", "exchange", "receive"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const query: TradeQuery = {
    page: Number(searchParams.get("page")) || 1,
    pageSize: Number(searchParams.get("pageSize")) || 20,
    ticker: searchParams.get("ticker") ?? undefined,
    politician: searchParams.get("politician") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  };

  const party = searchParams.get("party");
  if (party && PARTIES.includes(party as Party)) query.party = party as Party;

  const chamber = searchParams.get("chamber");
  if (chamber && CHAMBERS.includes(chamber as Chamber))
    query.chamber = chamber as Chamber;

  const txType = searchParams.get("txType");
  if (txType && TX_TYPES.includes(txType as TxType))
    query.txType = txType as TxType;

  const result = await getTrades(query);
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
