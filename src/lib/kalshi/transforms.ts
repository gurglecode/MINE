import type { KalshiMarket, AppMarket } from "@/types";

export function toAppMarket(m: KalshiMarket): AppMarket {
  const yesPrice = m.yes_ask > 0 ? m.yes_ask / 100 : m.last_price / 100;
  const noPrice = m.no_ask > 0 ? m.no_ask / 100 : 1 - yesPrice;
  const spread = Math.abs(m.yes_ask - m.yes_bid) / 100;

  return {
    ticker: m.ticker,
    title: m.title,
    category: m.category || "Other",
    yesPrice,
    noPrice,
    spread,
    volume24h: m.volume_24h ?? m.volume ?? 0,
    openInterest: m.open_interest ?? 0,
    closesAt: new Date(m.close_time),
    rulesText: [m.rules_primary, m.rules_secondary].filter(Boolean).join(" "),
  };
}
