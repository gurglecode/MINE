"use client";

import { useEffect, useState, useRef } from "react";
import type { AppMarket } from "@/types";

interface Particle {
  id: number;
  x: number;
  color: string;
  size: number;
  rotation: number;
  duration: number;
  delay: number;
  shape: "rect" | "circle" | "ribbon";
  drift: number;
}

const COLORS = [
  "#6366f1", // indigo
  "#34d399", // emerald
  "#fbbf24", // gold
  "#f472b6", // pink
  "#60a5fa", // blue
  "#a78bfa", // violet
  "#ffffff", // white
  "#86efac", // light green
];

function makeParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 6 + Math.random() * 10,
    rotation: Math.random() * 360,
    duration: 1.8 + Math.random() * 2,
    delay: Math.random() * 0.6,
    shape: (["rect", "circle", "ribbon"] as const)[Math.floor(Math.random() * 3)],
    drift: (Math.random() - 0.5) * 120,
  }));
}

export interface TradeSuccessData {
  market: AppMarket;
  side: "yes" | "no";
  price: number;
  count: number;
}

interface Props {
  trade: TradeSuccessData;
  onDone: () => void;
}

export function TradeConfetti({ trade, onDone }: Props) {
  const [particles] = useState(() => makeParticles(72));
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setExiting(true);
      setTimeout(onDone, 600);
    }, 3800);
    return () => clearTimeout(timerRef.current);
  }, [onDone]);

  const sideColor = trade.side === "yes" ? "#34d399" : "#f87171";
  const sideLabel = trade.side.toUpperCase();
  const cost = ((trade.price / 100) * trade.count).toFixed(2);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-500 ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={() => { setExiting(true); setTimeout(onDone, 500); }}
    >
      {/* Confetti particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            position: "fixed",
            top: "-10px",
            left: `${p.x}%`,
            width: p.shape === "ribbon" ? p.size * 0.4 : p.size,
            height: p.shape === "ribbon" ? p.size * 2.5 : p.size,
            borderRadius: p.shape === "circle" ? "50%" : p.shape === "ribbon" ? "2px" : "2px",
            background: p.color,
            opacity: 0.9,
            animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards`,
            transform: `rotate(${p.rotation}deg)`,
            "--drift": `${p.drift}px`,
            "--dur": `${p.duration}s`,
          } as React.CSSProperties}
        />
      ))}

      {/* Success card */}
      <div
        className={`relative bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl transition-transform duration-300 ${
          exiting ? "scale-90" : "scale-100"
        }`}
        style={{ animation: "popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Checkmark ring */}
        <div className="relative mx-auto mb-5 w-20 h-20">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: "conic-gradient(from 0deg, #34d399, #6366f1, #34d399)",
              animation: "spinRing 3s linear infinite",
              padding: "3px",
            }}
          >
            <div className="w-full h-full rounded-full bg-[#12121a]" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-9 h-9 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              style={{ animation: "drawCheck 0.5s 0.2s ease both" }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-1">Trade Placed!</h2>
        <p className="text-sm text-[#8888a0] mb-6 line-clamp-2">{trade.market.title}</p>

        <div className="flex gap-3 mb-6">
          <div
            className="flex-1 rounded-xl py-3 border"
            style={{
              background: trade.side === "yes" ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
              borderColor: trade.side === "yes" ? "rgba(52,211,153,0.3)" : "rgba(248,113,113,0.3)",
            }}
          >
            <div className="text-2xl font-bold font-mono" style={{ color: sideColor }}>
              {sideLabel}
            </div>
            <div className="text-xs text-[#4a4a60] mt-0.5">side</div>
          </div>
          <div className="flex-1 bg-[#1a1a26] border border-[#2a2a3a] rounded-xl py-3">
            <div className="text-2xl font-bold font-mono text-white">{trade.price}¢</div>
            <div className="text-xs text-[#4a4a60] mt-0.5">price</div>
          </div>
          <div className="flex-1 bg-[#1a1a26] border border-[#2a2a3a] rounded-xl py-3">
            <div className="text-2xl font-bold font-mono text-white">${cost}</div>
            <div className="text-xs text-[#4a4a60] mt-0.5">total</div>
          </div>
        </div>

        <button
          onClick={() => { setExiting(true); setTimeout(onDone, 500); }}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
        >
          Keep Trading
        </button>

        <p className="text-xs text-[#4a4a60] mt-3">Tap anywhere to dismiss</p>
      </div>

      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(0) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) translateX(var(--drift)) rotate(720deg); opacity: 0; }
        }
        @keyframes popIn {
          0%   { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1);   opacity: 1; }
        }
        @keyframes spinRing {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes drawCheck {
          0%   { stroke-dasharray: 0 40; opacity: 0; }
          100% { stroke-dasharray: 40 0; opacity: 1; }
        }
      `}</style>
    </div>
  );
}
