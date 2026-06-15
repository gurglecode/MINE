import { z } from "zod";
import type { AppMarket, MarketAnalysis } from "@/types";
import { kellyFraction } from "./kelly";

const AnalysisItemSchema = z.object({
  ticker: z.string(),
  estimated_probability: z.number().min(0).max(1),
  confidence: z.number().min(0).max(100),
  edge_direction: z.enum(["yes", "no", "none"]),
  reasoning: z.string(),
  data_quality: z.enum(["high", "medium", "low"]),
});

export function parseAnalysisResponse(
  rawJson: string,
  markets: AppMarket[]
): MarketAnalysis[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return fallbackAnalyses(markets);
  }

  if (!Array.isArray(parsed)) return fallbackAnalyses(markets);

  return markets.map((market, i) => {
    const raw = parsed[i];
    const result = AnalysisItemSchema.safeParse(raw);
    if (!result.success) {
      return fallbackAnalysis(market.ticker);
    }
    const d = result.data;
    const kf = kellyFraction(d.estimated_probability, market.yesPrice);
    return {
      ticker: d.ticker,
      estimatedProbability: d.estimated_probability,
      confidenceScore: d.confidence,
      edgeDirection: d.edge_direction,
      reasoning: d.reasoning,
      dataQuality: d.data_quality,
      kellyFraction: kf,
    };
  });
}

function fallbackAnalysis(ticker: string): MarketAnalysis {
  return {
    ticker,
    estimatedProbability: 0.5,
    confidenceScore: 0,
    edgeDirection: "none",
    reasoning: "Analysis unavailable.",
    dataQuality: "low",
    kellyFraction: 0,
  };
}

function fallbackAnalyses(markets: AppMarket[]): MarketAnalysis[] {
  return markets.map((m) => fallbackAnalysis(m.ticker));
}
