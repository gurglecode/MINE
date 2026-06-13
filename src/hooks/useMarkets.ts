import useSWR from "swr";
import type { AppMarket } from "@/types";

const POLL_INTERVAL =
  typeof window !== "undefined"
    ? Number(process.env.NEXT_PUBLIC_POLL_INTERVAL_MS) || 30_000
    : 30_000;

async function fetcher(url: string): Promise<AppMarket[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  return data.markets ?? [];
}

export function useMarkets() {
  const { data, error, isLoading, mutate } = useSWR<AppMarket[]>(
    "/api/kalshi/markets",
    fetcher,
    {
      refreshInterval: POLL_INTERVAL,
      revalidateOnFocus: true,
      dedupingInterval: 10_000,
    }
  );

  return {
    markets: data ?? [],
    isLoading,
    error,
    refresh: mutate,
  };
}
