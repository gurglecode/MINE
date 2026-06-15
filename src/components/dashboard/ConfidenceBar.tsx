interface ConfidenceBarProps {
  score: number;
  showLabel?: boolean;
}

export function ConfidenceBar({ score, showLabel = false }: ConfidenceBarProps) {
  const color =
    score >= 80
      ? "from-emerald-500 to-green-400"
      : score >= 65
      ? "from-emerald-600 to-emerald-400"
      : score >= 40
      ? "from-amber-600 to-amber-400"
      : "from-[#2a2a3a] to-[#3a3a4a]";

  const glowColor =
    score >= 80
      ? "shadow-emerald-500/40"
      : score >= 65
      ? "shadow-emerald-600/30"
      : score >= 40
      ? "shadow-amber-600/20"
      : "";

  return (
    <div className="space-y-1">
      {showLabel && (
        <div className="flex justify-between text-xs">
          <span className="text-[#8888a0]">Confidence</span>
          <span className={score >= 65 ? "text-emerald-400" : score >= 40 ? "text-amber-400" : "text-[#8888a0]"}>
            {score}
          </span>
        </div>
      )}
      <div className="h-1.5 bg-[#1a1a26] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700 ${score >= 80 ? `shadow-sm ${glowColor}` : ""}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
