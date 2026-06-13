"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMarkets } from "@/hooks/useMarkets";
import { useAnalysis } from "@/hooks/useAnalysis";
import type { AppMarket } from "@/types";
import { MarketList } from "./MarketList";
import { MetricsBar } from "./MetricsBar";
import { OrderPanel } from "./OrderPanel";
import { NotificationSettings } from "./NotificationSettings";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { TradeConfetti, type TradeSuccessData } from "@/components/ui/TradeConfetti";

export function DashboardShell({ isAuthenticated }: { isAuthenticated: boolean }) {
  const router = useRouter();
  const { markets, isLoading, error: marketsError, refresh } = useMarkets();
  const { enrichedMarkets, isAnalyzing, requestNotifPermission } = useAnalysis(markets);
  const [focusedMarket, setFocusedMarket] = useState<AppMarket | null>(null);
  const [showOrders, setShowOrders] = useState(false);
  const [showNotifSettings, setShowNotifSettings] = useState(false);
  const [tradeSuccess, setTradeSuccess] = useState<TradeSuccessData | null>(null);

  const handleAnalyze = useCallback((market: AppMarket) => {
    setFocusedMarket(market);
  }, []);

  const handleBet = useCallback(
    async (market: AppMarket, side: "yes" | "no") => {
      const price = side === "yes"
        ? Math.round(market.yesPrice * 100)
        : Math.round(market.noPrice * 100);

      const res = await fetch("/api/kalshi/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker: market.ticker,
          side,
          count: 1,
          price,
          type: "limit",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Order failed");
      }

      setTradeSuccess({ market, side, price, count: 1 });
    },
    []
  );

  async function handleLogout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.push("/login");
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 bg-[#0a0a0f] border-b border-[#2a2a3a] z-10">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h1 className="text-sm font-semibold text-white tracking-tight">
            Kalshi Analyst
          </h1>
          <div className="w-px h-4 bg-[#2a2a3a]" />
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { requestNotifPermission(); setShowNotifSettings(true); }}
            title="Alert settings"
            className="p-1.5 rounded-lg text-[#4a4a60] hover:text-[#8888a0] hover:bg-[#1a1a26] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>

          {isAuthenticated && (
            <button
              onClick={() => setShowOrders((s) => !s)}
              className={`p-1.5 rounded-lg transition-colors ${
                showOrders
                  ? "text-indigo-400 bg-indigo-900/20"
                  : "text-[#4a4a60] hover:text-[#8888a0] hover:bg-[#1a1a26]"
              }`}
              title="Portfolio"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </button>
          )}

          <button
            onClick={() => refresh()}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-[#4a4a60] hover:text-[#8888a0] hover:bg-[#1a1a26] transition-colors disabled:opacity-40"
            title="Refresh"
          >
            <svg className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 rounded-lg text-[#4a4a60] hover:text-red-400 hover:bg-red-900/10 transition-colors"
            >
              Sign out
            </button>
          )}
        </div>
      </header>

      {/* Metrics */}
      <MetricsBar markets={enrichedMarkets} isAnalyzing={isAnalyzing} />

      {marketsError && (
        <div className="px-4 py-2 bg-red-900/20 border-b border-red-800/40 text-xs text-red-400">
          Failed to load markets: {(marketsError as Error)?.message ?? String(marketsError)}
          <button onClick={() => refresh()} className="ml-2 underline">Retry</button>
        </div>
      )}

      {/* Portfolio panel */}
      {isAuthenticated && showOrders && (
        <div className="px-4 py-3 border-b border-[#2a2a3a] bg-[#0a0a0f]">
          <OrderPanel />
        </div>
      )}

      {/* Main content: market list + chat */}
      <div className="flex-1 flex overflow-hidden">
        {/* Markets (left) */}
        <div className="flex-1 overflow-hidden border-r border-[#2a2a3a]">
          {isLoading && !markets.length ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <LoadingSpinner className="w-8 h-8" />
                <span className="text-sm text-[#4a4a60]">Loading live markets...</span>
              </div>
            </div>
          ) : (
            <MarketList
              markets={enrichedMarkets}
              isLoading={isLoading}
              isAuthenticated={isAuthenticated}
              onAnalyze={handleAnalyze}
              onBet={handleBet}
            />
          )}
        </div>

        {/* Chat (right) */}
        <div className="w-[380px] flex-shrink-0 flex flex-col">
          <ChatPanel
            marketContext={enrichedMarkets}
            focusedMarket={focusedMarket}
          />
        </div>
      </div>

      {showNotifSettings && (
        <NotificationSettings onClose={() => setShowNotifSettings(false)} />
      )}

      {tradeSuccess && (
        <TradeConfetti
          trade={tradeSuccess}
          onDone={() => setTradeSuccess(null)}
        />
      )}
    </div>
  );
}
