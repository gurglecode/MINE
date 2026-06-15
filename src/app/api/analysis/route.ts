import { NextRequest, NextResponse } from "next/server";
import type { AppMarket, MarketAnalysis } from "@/types";
import { getAnthropicClient } from "@/lib/anthropic";
import { ANALYSIS_SYSTEM_PROMPT, buildAnalysisBatch } from "@/lib/analysis/prompts";
import { parseAnalysisResponse } from "@/lib/analysis/scoring";

const BATCH_SIZE = 20;

const cache = new Map<string, { result: MarketAnalysis; ts: number }>();
const CACHE_TTL = 5 * 60 * 1000;

function getCacheKey(ticker: string, priceKey: number): string {
  return `${ticker}:${priceKey}`;
}

function priceBucket(price: number): number {
  return Math.round(price * 100 / 2) * 2;
}

async function analyzeBatch(markets: AppMarket[]): Promise<MarketAnalysis[]> {
  const client = getAnthropicClient();
  const prompt = buildAnalysisBatch(markets);

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });

  const text = msg.content[0].type === "text" ? msg.content[0].text : "[]";
  return parseAnalysisResponse(text, markets);
}

export async function POST(req: NextRequest) {
  try {
    const { markets }: { markets: AppMarket[] } = await req.json();
    if (!markets?.length) return NextResponse.json({ analyses: [] });

    const needAnalysis: AppMarket[] = [];
    const cached: Record<string, MarketAnalysis> = {};
    const now = Date.now();

    for (const m of markets) {
      const key = getCacheKey(m.ticker, priceBucket(m.yesPrice));
      const hit = cache.get(key);
      if (hit && now - hit.ts < CACHE_TTL) {
        cached[m.ticker] = hit.result;
      } else {
        needAnalysis.push(m);
      }
    }

    const freshResults: MarketAnalysis[] = [];
    for (let i = 0; i < needAnalysis.length; i += BATCH_SIZE) {
      const batch = needAnalysis.slice(i, i + BATCH_SIZE);
      const results = await analyzeBatch(batch);
      results.forEach((r) => {
        const key = getCacheKey(r.ticker, priceBucket(
          needAnalysis.find((m) => m.ticker === r.ticker)?.yesPrice ?? 0
        ));
        cache.set(key, { result: r, ts: now });
        freshResults.push(r);
      });
    }

    const allResults = markets.map(
      (m) =>
        cached[m.ticker] ??
        freshResults.find((r) => r.ticker === m.ticker) ?? {
          ticker: m.ticker,
          estimatedProbability: 0.5,
          confidenceScore: 0,
          edgeDirection: "none" as const,
          reasoning: "",
          dataQuality: "low" as const,
          kellyFraction: 0,
        }
    );

    return NextResponse.json({ analyses: allResults });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
