"use client";

import { useState, useEffect } from "react";

export interface NotifPrefs {
  email: string;
  phone: string;
  threshold: number;
  enabled: boolean;
}

const DEFAULT: NotifPrefs = { email: "", phone: "", threshold: 75, enabled: true };
const STORAGE_KEY = "kalshi_notif_prefs";

export function loadPrefs(): NotifPrefs {
  if (typeof window === "undefined") return DEFAULT;
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") };
  } catch {
    return DEFAULT;
  }
}

export function savePrefs(prefs: NotifPrefs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

interface Props {
  onClose: () => void;
}

export function NotificationSettings({ onClose }: Props) {
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  function update(patch: Partial<NotifPrefs>) {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      savePrefs(next);
      return next;
    });
  }

  const hasEmail = process.env.NEXT_PUBLIC_HAS_EMAIL === "1";
  const hasSms = process.env.NEXT_PUBLIC_HAS_SMS === "1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-white">Alert Settings</h2>
          <button onClick={onClose} className="text-[#4a4a60] hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5">
          {/* Toggle */}
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-[#e8e8f0]">Enable alerts</span>
            <button
              onClick={() => update({ enabled: !prefs.enabled })}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                prefs.enabled ? "bg-indigo-600" : "bg-[#2a2a3a]"
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  prefs.enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </label>

          {/* Threshold */}
          <div>
            <label className="block text-xs text-[#8888a0] mb-2">
              Confidence threshold: <span className="text-indigo-400 font-mono">{prefs.threshold}</span>
            </label>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={prefs.threshold}
              onChange={(e) => update({ threshold: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-[#4a4a60] mt-1">
              <span>50 (more alerts)</span>
              <span>95 (fewer, higher confidence)</span>
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-[#8888a0] mb-1.5 uppercase tracking-wider">
              Email
              {!hasEmail && (
                <span className="ml-2 normal-case text-amber-500/70 font-normal">requires RESEND_API_KEY in .env.local</span>
              )}
            </label>
            <input
              type="email"
              value={prefs.email}
              onChange={(e) => update({ email: e.target.value })}
              placeholder="you@example.com"
              className="w-full bg-[#1a1a26] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#4a4a60] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-medium text-[#8888a0] mb-1.5 uppercase tracking-wider">
              Phone (SMS)
              {!hasSms && (
                <span className="ml-2 normal-case text-amber-500/70 font-normal">requires Twilio keys in .env.local</span>
              )}
            </label>
            <input
              type="tel"
              value={prefs.phone}
              onChange={(e) => update({ phone: e.target.value })}
              placeholder="+15551234567"
              className="w-full bg-[#1a1a26] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#4a4a60] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <p className="text-xs text-[#4a4a60]">
            Alerts fire when analysis finds a new opportunity above your confidence threshold. Email and SMS run server-side so you get notified even if you switch tabs.
          </p>

          <button
            onClick={onClose}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
