import type { AppMarket } from "@/types";

interface NotifyPayload {
  market: AppMarket;
  confidenceScore: number;
  kellyFraction: number;
  side: "yes" | "no";
  email?: string;
  phone?: string;
}

export async function sendEmailAlert(payload: NotifyPayload): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  const { market, confidenceScore, kellyFraction, side } = payload;
  const price = side === "yes" ? Math.round(market.yesPrice * 100) : Math.round(market.noPrice * 100);
  const kelly = (Math.abs(kellyFraction) * 100).toFixed(1);

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || "Kalshi Analyst <alerts@resend.dev>",
      to: [payload.email!],
      subject: `🔥 Strong Bet Alert: ${market.title.slice(0, 60)}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0a0a0f;color:#e8e8f0;border-radius:12px;">
          <h2 style="margin:0 0 4px;color:#fff;font-size:18px;">Strong Bet Detected</h2>
          <p style="margin:0 0 20px;color:#8888a0;font-size:13px;">Kalshi Analyst found a high-confidence opportunity</p>

          <div style="background:#12121a;border:1px solid #2a2a3a;border-radius:10px;padding:16px;margin-bottom:16px;">
            <p style="margin:0 0 8px;font-size:15px;color:#fff;font-weight:600;">${market.title}</p>
            <p style="margin:0;font-size:13px;color:#8888a0;">${market.category} · Closes ${market.closesAt.toLocaleString()}</p>
          </div>

          <div style="display:flex;gap:12px;margin-bottom:16px;">
            <div style="flex:1;background:#12121a;border:1px solid #2a2a3a;border-radius:8px;padding:12px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:#6366f1;font-family:monospace;">${confidenceScore}</div>
              <div style="font-size:11px;color:#8888a0;text-transform:uppercase;letter-spacing:.05em;">Confidence</div>
            </div>
            <div style="flex:1;background:#12121a;border:1px solid ${side === "yes" ? "#065f46" : "#7f1d1d"};border-radius:8px;padding:12px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:${side === "yes" ? "#34d399" : "#f87171"};font-family:monospace;">${side.toUpperCase()}</div>
              <div style="font-size:11px;color:#8888a0;text-transform:uppercase;letter-spacing:.05em;">@ ${price}¢</div>
            </div>
            <div style="flex:1;background:#12121a;border:1px solid #2a2a3a;border-radius:8px;padding:12px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:#fff;font-family:monospace;">${kelly}%</div>
              <div style="font-size:11px;color:#8888a0;text-transform:uppercase;letter-spacing:.05em;">Kelly Size</div>
            </div>
          </div>

          ${market.analysisReasoning ? `<p style="font-size:13px;color:#8888a0;font-style:italic;background:#12121a;border:1px solid #2a2a3a;border-radius:8px;padding:12px;margin:0;">"${market.analysisReasoning}"</p>` : ""}

          <p style="margin:20px 0 0;font-size:11px;color:#4a4a60;text-align:center;">Kalshi Analyst · Past analysis does not guarantee future results · Bet responsibly</p>
        </div>
      `,
    }),
  });
}

export async function sendSmsAlert(payload: NotifyPayload): Promise<void> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) return;

  const { market, confidenceScore, kellyFraction, side } = payload;
  const price = side === "yes" ? Math.round(market.yesPrice * 100) : Math.round(market.noPrice * 100);
  const kelly = (Math.abs(kellyFraction) * 100).toFixed(1);
  const title = market.title.length > 60 ? market.title.slice(0, 57) + "..." : market.title;

  const body = `🔥 Kalshi Alert\n${title}\n${side.toUpperCase()} @ ${price}¢ | Score: ${confidenceScore}/100 | Kelly: ${kelly}%\nBet responsibly.`;

  const creds = Buffer.from(`${sid}:${token}`).toString("base64");
  await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: payload.phone!, From: from, Body: body }),
  });
}
