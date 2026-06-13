import type { AppMarket } from "@/types";

export const ANALYSIS_SYSTEM_PROMPT = `You are an expert prediction market analyst specializing in Kalshi, a regulated US prediction exchange. You evaluate whether current market prices correctly reflect the true probability of events occurring. You reason from recent news, base rates, historical patterns, and market microstructure. You are concise, data-driven, and intellectually honest about uncertainty.

ALWAYS respond with valid JSON only — no markdown, no commentary outside the JSON.`;

export function buildAnalysisBatch(markets: AppMarket[]): string {
  const summaries = markets.map((m) => ({
    ticker: m.ticker,
    title: m.title,
    category: m.category,
    yes_price_pct: Math.round(m.yesPrice * 100),
    no_price_pct: Math.round(m.noPrice * 100),
    spread_cents: Math.round(m.spread * 100),
    volume_24h: m.volume24h,
    open_interest: m.openInterest,
    hours_to_close: Math.max(
      0,
      Math.round((m.closesAt.getTime() - Date.now()) / 3_600_000)
    ),
    rules: m.rulesText?.slice(0, 300) || "",
  }));

  return `Analyze these ${markets.length} open Kalshi prediction markets. For EACH market return exactly:
- ticker: the market ticker (string)
- estimated_probability: your best estimate of the true YES probability (0.0 to 1.0)
- confidence: how confident you are in your estimate, 0-100 (higher = more data/certainty)
- edge_direction: "yes", "no", or "none" (which side offers positive expected value vs market price)
- reasoning: 2-3 sentence explanation of the key factors driving your assessment
- data_quality: "high" (clear data), "medium" (some uncertainty), or "low" (speculative/limited data)

Markets: ${JSON.stringify(summaries, null, 2)}

Respond ONLY with a JSON array of objects in the same order as the input. No other text.`;
}

export function buildChatSystemPrompt(markets: AppMarket[]): string {
  const top = markets
    .filter((m) => (m.confidenceScore ?? 0) > 0)
    .sort((a, b) => (b.confidenceScore ?? 0) - (a.confidenceScore ?? 0))
    .slice(0, 15);

  const snapshot = top.map((m) => ({
    ticker: m.ticker,
    title: m.title,
    yes_price: `${Math.round(m.yesPrice * 100)}¢`,
    confidence: m.confidenceScore ?? "?",
    suggested: m.suggestedSide
      ? `${m.suggestedSide.toUpperCase()} — Kelly ${Math.abs((m.kellyFraction ?? 0) * 100).toFixed(1)}%`
      : "No edge",
    reasoning: m.analysisReasoning ?? "",
  }));

  return `You are an AI betting analyst assistant for a Kalshi prediction markets dashboard. You have access to the following live market analysis (top markets by confidence score):

${JSON.stringify(snapshot, null, 2)}

Answer user questions about these markets, explain your reasoning, suggest bet sizing strategies, and help the user understand prediction market dynamics. Be concise and use bullet points for multi-part answers. Never suggest betting more than 5% of a bankroll on any single market. Always remind users that betting involves risk and past analysis doesn't guarantee future results.`;
}
