import type { AppMarket } from "@/types";
import { formatVolume, formatCurrency } from "@/lib/utils/format";

interface MetricsBarProps {
  markets: AppMarket[];
  isAnalyzing: boolean;
  balance?: number;
}

export function MetricsBar({ markets, isAnalyzing, balance }: MetricsBarProps) {
  const withEdge = markets.filter((m) => (m.confidenceScore ?? 0) >= 65);
  const strongEdge = markets.filter((m) => (m.confidenceScore ?? 0) >= 80);
  const totalVol = markets.reduce((s, m) => s + (m.volume24h ?? 0), 0);

  return (
    <div className="flex items-center gap-6 px-5 py-3 bg-[#0e0e16] border-b border-[#2a2a3a] text-xs overflow-x-auto">
      <Metric label="Live Markets" value={markets.length.toString()} />
      <Metric
        label="With Edge"
        value={withEdge.length.toString()}
        accent={withEdge.length > 0 ? "emerald" : undefined}
      />
      <Metric
        label="Strong Edge"
        value={strongEdge.length.toString()}
        accent={strongEdge.length > 0 ? "emerald" : undefined}
        pulse={strongEdge.length > 0}
      />
      <Metric label="24h Volume" value={formatVolume(totalVol)} />
      {balance !== undefined && (
        <Metric label="Balance" value={formatCurrency(balance)} accent="blue" />
      )}
      {isAnalyzing && (
        <span className="text-indigo-400 animate-pulse ml-auto whitespace-nowrap">
          AI analyzing...
        </span>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
  pulse,
}: {
  label: string;
  value: string;
  accent?: "emerald" | "blue";
  pulse?: boolean;
}) {
  const valueColor =
    accent === "emerald"
      ? "text-emerald-400"
      : accent === "blue"
      ? "text-blue-400"
      : "text-white";

  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-[#4a4a60]">{label}</span>
      <span className={`font-mono font-semibold ${valueColor} ${pulse ? "animate-pulse-slow" : ""}`}>
        {value}
      </span>
    </div>
  );
}
