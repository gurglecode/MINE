"use client";

import { useState } from "react";
import type { AppMarket } from "@/types";
import { formatVolume, timeUntil } from "@/lib/utils/format";
import { ConfidenceBar } from "./ConfidenceBar";
import { Badge } from "@/components/ui/Badge";

interface MarketCardProps {
  market: AppMarket;
  onAnalyze?: (market: AppMarket) => void;
  onBet?: (market: AppMarket, side: "yes" | "no") => void;
  isAuthenticated?: boolean;
}

export function MarketCard({ market, onAnalyze, onBet, isAuthenticated }: MarketCardProps) {
  const [placing, setPlacing] = useState<"yes" | "no" | null>(null);
  const [placed, setPlaced] = useState(false);

  const score = market.confidenceScore ?? 0;
  const kelly = market.kellyFraction ?? 0;
  const side = market.suggestedSide;
  const hasEdge = side !== null && side !== undefined && Math.abs(kelly) > 0.001;

  const yesPercent = Math.round(market.yesPrice * 100);
  const noPercent = 100 - yesPercent;
  const timeLeft = timeUntil(market.closesAt);

  const edgeBorder =
    score >= 80
      ? "border-emerald-700/60"
      : score >= 65
      ? "border-emerald-800/40"
      : score >= 40
      ? "border-amber-800/30"
      : "border-[#2a2a3a]";

  const edgeGlow =
    score >= 80 ? "shadow-sm shadow-emerald-900/40" : "";

  async function handleBet(betSide: "yes" | "no") {
    if (!onBet) return;
    setPlacing(betSide);
    try {
      await onBet(market, betSide);
      setPlaced(true);
      setTimeout(() => setPlaced(false), 3000);
    } finally {
      setPlacing(null);
    }
  }

  return (
    <div
      className={`bg-[#12121a] border ${edgeBorder} ${edgeGlow} rounded-xl p-4 transition-all duration-300 hover:bg-[#14141e] group`}
    >
      <div className="flex items-start gap-3">
        {/* Price display */}
        <div className="flex-shrink-0 text-center min-w-[52px]">
          <div className="text-2xl font-bold text-white font-mono leading-none">{yesPercent}</div>
          <div className="text-[10px] text-[#8888a0] uppercase tracking-wider mt-0.5">YES%</div>
        </div>

        {/* Market info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-white leading-snug line-clamp-2 group-hover:text-indigo-300 transition-colors">
            {market.title}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <Badge variant="gray" className="text-[10px]">{market.category}</Badge>
            <span className="text-[10px] text-[#4a4a60]">{timeLeft}</span>
            <span className="text-[10px] text-[#4a4a60]">
              {formatVolume(market.volume24h)} vol
            </span>
          </div>
        </div>

        {/* Score */}
        {score > 0 && (
          <div className="flex-shrink-0 text-center">
            <div
              className={`text-lg font-bold font-mono ${
                score >= 80 ? "text-emerald-400" : score >= 65 ? "text-emerald-500" : score >= 40 ? "text-amber-400" : "text-[#8888a0]"
              }`}
            >
              {score}
            </div>
            <div className="text-[10px] text-[#4a4a60] uppercase tracking-wider">score</div>
          </div>
        )}
      </div>

      {/* Confidence bar */}
      {score > 0 && (
        <div className="mt-3">
          <ConfidenceBar score={score} />
        </div>
      )}

      {/* Edge + Kelly */}
      {hasEdge && (
        <div className="mt-3 flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
              side === "yes"
                ? "bg-emerald-900/30 text-emerald-400 border border-emerald-800/50"
                : "bg-red-900/30 text-red-400 border border-red-800/50"
            }`}
          >
            <span className="uppercase">{side}</span>
            <span className="opacity-60">•</span>
            <span>Kelly {(Math.abs(kelly) * 100).toFixed(1)}%</span>
          </div>
          {market.dataQuality === "low" && (
            <span className="text-[10px] text-amber-500/70">low data</span>
          )}
        </div>
      )}

      {/* Reasoning tooltip */}
      {market.analysisReasoning && (
        <p className="mt-2 text-xs text-[#4a4a60] line-clamp-2 italic">
          {market.analysisReasoning}
        </p>
      )}

      {/* Action buttons */}
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => onAnalyze?.(market)}
          className="flex-1 text-xs py-1.5 rounded-lg bg-[#1a1a26] hover:bg-[#22223a] text-[#8888a0] hover:text-indigo-400 border border-[#2a2a3a] hover:border-indigo-700/40 transition-all"
        >
          Ask AI
        </button>
        {isAuthenticated && side && (
          <>
            <button
              onClick={() => handleBet("yes")}
              disabled={!!placing}
              className="flex-1 text-xs py-1.5 rounded-lg bg-emerald-900/20 hover:bg-emerald-900/40 text-emerald-400 border border-emerald-800/40 hover:border-emerald-700 transition-all disabled:opacity-50"
            >
              {placing === "yes" ? "..." : placed ? "✓" : `Buy YES ${yesPercent}¢`}
            </button>
            <button
              onClick={() => handleBet("no")}
              disabled={!!placing}
              className="flex-1 text-xs py-1.5 rounded-lg bg-red-900/20 hover:bg-red-900/40 text-red-400 border border-red-800/40 hover:border-red-700 transition-all disabled:opacity-50"
            >
              {placing === "no" ? "..." : `Buy NO ${noPercent}¢`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
