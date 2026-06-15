"use client";

import { useEffect, useRef, useState } from "react";
import type { AppMarket } from "@/types";
import { useChat } from "@/hooks/useChat";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface ChatPanelProps {
  marketContext: AppMarket[];
  focusedMarket?: AppMarket | null;
}

const STARTERS = [
  "What's the best bet right now?",
  "Explain the Kelly Criterion",
  "Which markets have the most edge?",
  "How should I size my bets?",
];

export function ChatPanel({ marketContext, focusedMarket }: ChatPanelProps) {
  const { messages, sendMessage, isStreaming, error, clearChat } = useChat(marketContext);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [prevFocused, setPrevFocused] = useState<string | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-inject focused market context
  useEffect(() => {
    if (focusedMarket && focusedMarket.ticker !== prevFocused) {
      setPrevFocused(focusedMarket.ticker);
      sendMessage(
        `Analyze this market for me: "${focusedMarket.title}" — currently YES at ${Math.round(focusedMarket.yesPrice * 100)}¢. Should I bet, and if so, how much?`
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedMarket]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    sendMessage(text);
  }

  return (
    <div className="flex flex-col h-full bg-[#0e0e16]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a3a]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <span className="text-sm font-medium text-white">AI Analyst</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-[#4a4a60] hover:text-[#8888a0] transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 chat-scroll"
      >
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-xs text-[#4a4a60] text-center">
              Ask me anything about the live markets
            </p>
            <div className="grid grid-cols-1 gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs text-left px-3 py-2.5 rounded-xl bg-[#12121a] border border-[#2a2a3a] text-[#8888a0] hover:text-indigo-300 hover:border-indigo-700/40 transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-br-sm"
                    : "bg-[#12121a] border border-[#2a2a3a] text-[#e8e8f0] rounded-bl-sm"
                }`}
              >
                {msg.content || (
                  <span className="text-[#4a4a60] italic">Thinking...</span>
                )}
              </div>
            </div>
          ))
        )}

        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl rounded-bl-sm px-3.5 py-2.5">
              <LoadingSpinner className="w-4 h-4" />
            </div>
          </div>
        )}

        {error && (
          <div className="text-xs text-red-400 bg-red-900/20 border border-red-800/40 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-[#2a2a3a]">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about any market..."
            className="flex-1 bg-[#12121a] border border-[#2a2a3a] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#4a4a60] focus:outline-none focus:border-indigo-500/60 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
