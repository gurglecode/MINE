import { NextRequest, NextResponse } from "next/server";
import type { AppMarket } from "@/types";
import { sendEmailAlert, sendSmsAlert } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const {
      market,
      confidenceScore,
      kellyFraction,
      side,
      email,
      phone,
    }: {
      market: AppMarket;
      confidenceScore: number;
      kellyFraction: number;
      side: "yes" | "no";
      email?: string;
      phone?: string;
    } = await req.json();

    const payload = { market, confidenceScore, kellyFraction, side, email, phone };

    await Promise.allSettled([
      email ? sendEmailAlert(payload) : Promise.resolve(),
      phone ? sendSmsAlert(payload) : Promise.resolve(),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Notify failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
