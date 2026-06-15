import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { placeOrder, cancelOrder, getPortfolioOrders } from "@/lib/kalshi/client";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value;
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const [open, recent] = await Promise.all([
      getPortfolioOrders(token, "resting"),
      getPortfolioOrders(token),
    ]);
    return NextResponse.json({
      openOrders: open.orders ?? [],
      recentOrders: recent.orders ?? [],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to fetch orders";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value;
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { ticker, side, count, price, type = "limit" } = body;

    const orderBody: Parameters<typeof placeOrder>[1] = {
      ticker,
      action: "buy",
      side,
      count,
      type,
    };
    if (side === "yes") orderBody.yes_price = price;
    else orderBody.no_price = price;

    const result = await placeOrder(token, orderBody);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to place order";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value;
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { orderId } = await req.json();
    await cancelOrder(token, orderId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to cancel order";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
