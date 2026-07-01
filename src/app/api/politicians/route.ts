import { NextResponse } from "next/server";
import { getPoliticians } from "@/lib/capitoltrades";

export const revalidate = 300;

export async function GET() {
  const result = await getPoliticians();
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
