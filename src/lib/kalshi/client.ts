import { KALSHI_API_BASE } from "@/lib/utils/env";
import type { KalshiMarket, KalshiOrder, KalshiPosition, KalshiBalance } from "@/types";

async function kalshiFetch<T>(
  path: string,
  token: string | null,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${KALSHI_API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Kalshi API ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

export async function login(
  email: string,
  password: string
): Promise<{ token: string; member_id: string }> {
  return kalshiFetch("/login", null, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function getOpenMarkets(token: string | null): Promise<KalshiMarket[]> {
  let markets: KalshiMarket[] = [];
  let cursor: string | undefined;

  do {
    const params = new URLSearchParams({ status: "open", limit: "200" });
    if (cursor) params.set("cursor", cursor);

    const data = await kalshiFetch<{ markets: KalshiMarket[]; cursor?: string }>(
      `/markets?${params}`,
      token
    );
    markets = markets.concat(data.markets ?? []);
    cursor = data.cursor || undefined;
  } while (cursor && markets.length < 500);

  return markets;
}

export async function placeOrder(
  token: string,
  body: {
    ticker: string;
    action: "buy";
    side: "yes" | "no";
    count: number;
    yes_price?: number;
    no_price?: number;
    type: "limit" | "market";
    client_order_id?: string;
  }
): Promise<{ order: KalshiOrder }> {
  return kalshiFetch("/orders", token, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function cancelOrder(
  token: string,
  orderId: string
): Promise<void> {
  await kalshiFetch(`/orders/${orderId}`, token, { method: "DELETE" });
}

export async function getPortfolioOrders(
  token: string,
  status?: string
): Promise<{ orders: KalshiOrder[] }> {
  const params = new URLSearchParams({ limit: "20" });
  if (status) params.set("status", status);
  return kalshiFetch(`/portfolio/orders?${params}`, token);
}

export async function getPositions(
  token: string
): Promise<{ market_positions: KalshiPosition[] }> {
  return kalshiFetch("/portfolio/positions", token);
}

export async function getBalance(
  token: string
): Promise<{ balance: KalshiBalance }> {
  return kalshiFetch("/portfolio/balance", token);
}
