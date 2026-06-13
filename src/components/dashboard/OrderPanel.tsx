"use client";

import { useState } from "react";
import type { KalshiOrder, KalshiPosition } from "@/types";
import { formatCurrency } from "@/lib/utils/format";
import { useOrders, usePortfolio } from "@/hooks/usePortfolio";

export function OrderPanel() {
  const [tab, setTab] = useState<"orders" | "positions">("orders");
  const { openOrders, recentOrders, isLoading: ordersLoading, refresh: refreshOrders } = useOrders();
  const { positions, balance, isLoading: portfolioLoading } = usePortfolio();

  async function cancelOrder(orderId: string) {
    await fetch("/api/kalshi/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    refreshOrders();
  }

  const isLoading = ordersLoading || portfolioLoading;

  return (
    <div className="bg-[#0e0e16] border border-[#2a2a3a] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a3a]">
        <div className="flex gap-1">
          <TabBtn active={tab === "orders"} onClick={() => setTab("orders")}>Orders</TabBtn>
          <TabBtn active={tab === "positions"} onClick={() => setTab("positions")}>Positions</TabBtn>
        </div>
        {balance && (
          <span className="text-xs text-blue-400 font-mono">
            {formatCurrency(balance.balance)} available
          </span>
        )}
      </div>

      <div className="p-3 max-h-64 overflow-y-auto">
        {isLoading ? (
          <div className="text-xs text-[#4a4a60] py-4 text-center">Loading...</div>
        ) : tab === "orders" ? (
          <OrdersView
            openOrders={openOrders}
            recentOrders={recentOrders}
            onCancel={cancelOrder}
          />
        ) : (
          <PositionsView positions={positions} />
        )}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
        active ? "bg-[#1a1a26] text-white" : "text-[#4a4a60] hover:text-[#8888a0]"
      }`}
    >
      {children}
    </button>
  );
}

function OrdersView({
  openOrders,
  recentOrders,
  onCancel,
}: {
  openOrders: KalshiOrder[];
  recentOrders: KalshiOrder[];
  onCancel: (id: string) => void;
}) {
  if (!openOrders.length && !recentOrders.length) {
    return <div className="text-xs text-[#4a4a60] text-center py-4">No orders</div>;
  }

  return (
    <div className="space-y-2">
      {openOrders.length > 0 && (
        <>
          <div className="text-[10px] uppercase tracking-wider text-[#4a4a60] px-1">Open</div>
          {openOrders.map((o) => (
            <OrderRow key={o.order_id} order={o} onCancel={onCancel} />
          ))}
        </>
      )}
      {recentOrders.length > 0 && (
        <>
          <div className="text-[10px] uppercase tracking-wider text-[#4a4a60] px-1 mt-3">Recent</div>
          {recentOrders.slice(0, 5).map((o) => (
            <OrderRow key={o.order_id} order={o} />
          ))}
        </>
      )}
    </div>
  );
}

function OrderRow({
  order,
  onCancel,
}: {
  order: KalshiOrder;
  onCancel?: (id: string) => void;
}) {
  const price = order.yes_price ?? order.no_price ?? 0;
  const isOpen = order.status === "resting" || order.status === "pending";

  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#12121a] text-xs">
      <span
        className={`uppercase font-semibold text-[10px] px-1.5 py-0.5 rounded ${
          order.side === "yes" ? "bg-emerald-900/40 text-emerald-400" : "bg-red-900/40 text-red-400"
        }`}
      >
        {order.side}
      </span>
      <span className="flex-1 text-[#8888a0] truncate">{order.ticker}</span>
      <span className="font-mono text-white">{price}¢</span>
      <span className="text-[#4a4a60]">×{order.count}</span>
      {isOpen && onCancel && (
        <button
          onClick={() => onCancel(order.order_id)}
          className="text-red-500 hover:text-red-400 text-[10px] ml-1"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function PositionsView({ positions }: { positions: KalshiPosition[] }) {
  if (!positions.length) {
    return <div className="text-xs text-[#4a4a60] text-center py-4">No positions</div>;
  }

  return (
    <div className="space-y-2">
      {positions.map((p) => (
        <div key={p.ticker} className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#12121a] text-xs">
          <span className="flex-1 text-[#8888a0] truncate">{p.ticker}</span>
          <span className="font-mono text-white">{p.position} contracts</span>
          <span
            className={`font-mono text-[11px] ${p.realized_pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}
          >
            {p.realized_pnl >= 0 ? "+" : ""}
            {formatCurrency(p.realized_pnl)}
          </span>
        </div>
      ))}
    </div>
  );
}
