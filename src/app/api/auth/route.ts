import { NextRequest, NextResponse } from "next/server";
import { login } from "@/lib/kalshi/client";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const { action, email, password } = await req.json();

  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete("kalshi_token");
    return res;
  }

  if (action === "login") {
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }
    try {
      const { token, member_id } = await login(email, password);
      const res = NextResponse.json({ ok: true, member_id });
      res.cookies.set("kalshi_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
        path: "/",
      });
      return res;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      return NextResponse.json({ error: msg }, { status: 401 });
    }
  }

  if (action === "check") {
    const cookieStore = await cookies();
    const token = cookieStore.get("kalshi_token")?.value;
    return NextResponse.json({ authenticated: !!token });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
