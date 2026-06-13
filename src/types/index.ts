export interface KalshiMarket {
  ticker: string;
  event_ticker: string;
  market_type: string;
  title: string;
  subtitle?: string;
  status: "open" | "closed" | "settled";
  yes_bid: number;
  yes_ask: number;
  no_bid: number;
  no_ask: number;
  last_price: number;
  volume: number;
  volume_24h: number;
  open_interest: number;
  close_time: string;
  expiration_time?: string;
  category: string;
  rules_primary?: string;
  rules_secondary?: string;
  result?: string;
}

export interface KalshiOrder {
  order_id: string;
  user_id: string;
  ticker: string;
  action: "buy" | "sell";
  side: "yes" | "no";
  type: "limit" | "market";
  status: "resting" | "filled" | "canceled" | "pending";
  created_time: string;
  taker_fill_price?: number;
  no_price?: number;
  yes_price?: number;
  count: number;
  remaining_count?: number;
}

export interface KalshiPosition {
  ticker: string;
  market_title?: string;
  position: number;
  total_traded: number;
  resting_orders_count: number;
  realized_pnl: number;
  fees_paid: number;
}

export interface KalshiBalance {
  balance: number;
  payout?: number;
}

export interface AppMarket {
  ticker: string;
  title: string;
  category: string;
  yesPrice: number;
  noPrice: number;
  spread: number;
  volume24h: number;
  openInterest: number;
  closesAt: Date;
  rulesText: string;
  confidenceScore?: number;
  kellyFraction?: number;
  suggestedSide?: "yes" | "no" | null;
  analysisReasoning?: string;
  estimatedProbability?: number;
  dataQuality?: "high" | "medium" | "low";
  lastAnalyzedAt?: Date;
}

export interface MarketAnalysis {
  ticker: string;
  estimatedProbability: number;
  confidenceScore: number;
  edgeDirection: "yes" | "no" | "none";
  reasoning: string;
  dataQuality: "high" | "medium" | "low";
  kellyFraction: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  id: string;
}

export interface PlaceOrderRequest {
  ticker: string;
  side: "yes" | "no";
  count: number;
  price: number;
  type: "limit" | "market";
}
