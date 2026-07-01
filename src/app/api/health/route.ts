import { NextResponse } from "next/server";
import { getTrades } from "@/lib/capitoltrades";

export const revalidate = 0;

export async function GET() {
  const { source, total, fetchedAt } = await getTrades({ pageSize: 1 });
  return NextResponse.json({
    status: "ok",
    dataSource: source,
    liveAvailable: source === "live",
    sampleTotal: total,
    fetchedAt,
  });
}
