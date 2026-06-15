import useSWR from "swr";
import type { KalshiPosition, KalshiBalance, KalshiOrder } from "@/types";

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

export function usePortfolio() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/kalshi/portfolio",
    fetcher,
    { refreshInterval: 15_000 }
  );

  return {
    positions: (data?.positions ?? []) as KalshiPosition[],
    balance: data?.balance as KalshiBalance | undefined,
    isLoading,
    error,
    refresh: mutate,
  };
}

export function useOrders() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/kalshi/orders",
    fetcher,
    { refreshInterval: 15_000 }
  );

  return {
    openOrders: (data?.openOrders ?? []) as KalshiOrder[],
    recentOrders: (data?.recentOrders ?? []) as KalshiOrder[],
    isLoading,
    error,
    refresh: mutate,
  };
}
