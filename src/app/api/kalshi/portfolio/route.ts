import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getPositions, getBalance } from "@/lib/kalshi/client";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value;
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const [positionsRes, balanceRes] = await Promise.all([
      getPositions(token),
      getBalance(token),
    ]);

    return NextResponse.json({
      positions: positionsRes.market_positions ?? [],
      balance: balanceRes.balance,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to fetch portfolio";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
