"use client";

import { useState, useMemo } from "react";
import type { AppMarket } from "@/types";
import { MarketCard } from "./MarketCard";
import { SkeletonCard } from "@/components/ui/LoadingSpinner";

type SortKey = "confidence" | "volume" | "time" | "price";

interface MarketListProps {
  markets: AppMarket[];
  isLoading: boolean;
  isAuthenticated?: boolean;
  onAnalyze?: (market: AppMarket) => void;
  onBet?: (market: AppMarket, side: "yes" | "no") => Promise<void>;
}

export function MarketList({
  markets,
  isLoading,
  isAuthenticated,
  onAnalyze,
  onBet,
}: MarketListProps) {
  const [sort, setSort] = useState<SortKey>("confidence");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    const cats = Array.from(new Set(markets.map((m) => m.category).filter(Boolean)));
    return ["All", ...cats.sort()];
  }, [markets]);

  const sorted = useMemo(() => {
    let list =
      category === "All" ? markets : markets.filter((m) => m.category === category);

    return list.sort((a, b) => {
      if (sort === "confidence") return (b.confidenceScore ?? 0) - (a.confidenceScore ?? 0);
      if (sort === "volume") return b.volume24h - a.volume24h;
      if (sort === "time") return a.closesAt.getTime() - b.closesAt.getTime();
      if (sort === "price") return b.yesPrice - a.yesPrice;
      return 0;
    });
  }, [markets, sort, category]);

  if (isLoading && !markets.length) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="px-4 py-3 border-b border-[#2a2a3a] flex items-center gap-3 flex-wrap">
        {/* Sort */}
        <div className="flex items-center gap-1">
          {(["confidence", "volume", "time", "price"] as SortKey[]).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`text-xs px-2.5 py-1 rounded-lg capitalize transition-colors ${
                sort === s
                  ? "bg-indigo-600 text-white"
                  : "text-[#8888a0] hover:text-white hover:bg-[#1a1a26]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="ml-auto flex items-center gap-1 overflow-x-auto max-w-[320px]">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`text-xs px-2.5 py-1 rounded-lg whitespace-nowrap transition-colors ${
                category === cat
                  ? "bg-[#22223a] text-indigo-300 border border-indigo-700/40"
                  : "text-[#4a4a60] hover:text-[#8888a0]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Market cards */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sorted.length === 0 ? (
          <div className="text-center text-[#4a4a60] text-sm py-16">
            No markets found
          </div>
        ) : (
          sorted.map((m) => (
            <MarketCard
              key={m.ticker}
              market={m}
              onAnalyze={onAnalyze}
              onBet={onBet}
              isAuthenticated={isAuthenticated}
            />
          ))
        )}
      </div>
    </div>
  );
}
