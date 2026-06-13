"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { AppMarket, MarketAnalysis } from "@/types";
import { loadPrefs } from "@/components/dashboard/NotificationSettings";

const ALERT_THRESHOLD =
  typeof window !== "undefined"
    ? Number(process.env.NEXT_PUBLIC_ALERT_THRESHOLD) || 70
    : 70;

export function useAnalysis(markets: AppMarket[]) {
  const [analyses, setAnalyses] = useState<Record<string, MarketAnalysis>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prevScores = useRef<Record<string, number>>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifPermission = useRef<NotificationPermission>("default");

  useEffect(() => {
    if (typeof Notification !== "undefined") {
      notifPermission.current = Notification.permission;
    }
  }, []);

  const requestNotifPermission = useCallback(async () => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      const perm = await Notification.requestPermission();
      notifPermission.current = perm;
    }
  }, []);

  const runAnalysis = useCallback(
    async (marketsToAnalyze: AppMarket[]) => {
      if (!marketsToAnalyze.length) return;
      setIsAnalyzing(true);
      setError(null);
      try {
        const res = await fetch("/api/analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markets: marketsToAnalyze.slice(0, 60) }),
        });
        if (!res.ok) throw new Error(`Analysis API ${res.status}`);
        const { analyses: results }: { analyses: MarketAnalysis[] } = await res.json();

        const map: Record<string, MarketAnalysis> = {};
        results.forEach((r) => (map[r.ticker] = r));
        setAnalyses((prev) => ({ ...prev, ...map }));

        // Browser push + email/SMS notifications for new high-confidence opportunities
        const prefs = loadPrefs();
        const threshold = prefs.enabled ? prefs.threshold : ALERT_THRESHOLD;

        for (const r of results) {
          const prev = prevScores.current[r.ticker] ?? 0;
          const isNew = r.confidenceScore >= threshold && prev < threshold;
          const market = marketsToAnalyze.find((m) => m.ticker === r.ticker);

          if (isNew && market && r.edgeDirection !== "none") {
            // Browser notification
            if (notifPermission.current === "granted") {
              new Notification(`Strong Bet: ${market.title.slice(0, 50)}`, {
                body: `${r.edgeDirection.toUpperCase()} @ ${Math.round(market.yesPrice * 100)}¢ — ${r.confidenceScore}% confidence, Kelly ${Math.abs(r.kellyFraction * 100).toFixed(1)}%`,
                icon: "/favicon.ico",
              });
            }

            // Server-side email / SMS
            if (prefs.enabled && (prefs.email || prefs.phone)) {
              fetch("/api/notify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  market,
                  confidenceScore: r.confidenceScore,
                  kellyFraction: r.kellyFraction,
                  side: r.edgeDirection,
                  email: prefs.email || undefined,
                  phone: prefs.phone || undefined,
                }),
              }).catch(() => {});
            }
          }
          prevScores.current[r.ticker] = r.confidenceScore;
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Analysis failed");
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!markets.length) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      runAnalysis(markets);
    }, 1500);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [markets, runAnalysis]);

  const enrichedMarkets: AppMarket[] = markets.map((m) => {
    const a = analyses[m.ticker];
    if (!a) return m;
    return {
      ...m,
      confidenceScore: a.confidenceScore,
      kellyFraction: a.kellyFraction,
      suggestedSide:
        a.edgeDirection === "none" ? null : (a.edgeDirection as "yes" | "no"),
      analysisReasoning: a.reasoning,
      estimatedProbability: a.estimatedProbability,
      dataQuality: a.dataQuality,
      lastAnalyzedAt: new Date(),
    };
  });

  return { enrichedMarkets, isAnalyzing, error, requestNotifPermission };
}
