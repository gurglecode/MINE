import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getOpenMarkets } from "@/lib/kalshi/client";
import { toAppMarket } from "@/lib/kalshi/transforms";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value ?? null;
    const raw = await getOpenMarkets(token);
    const markets = raw.map(toAppMarket);
    return NextResponse.json({ markets }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to fetch markets";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
