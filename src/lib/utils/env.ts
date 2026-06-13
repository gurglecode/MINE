export function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\nAdd it to your .env.local file.`
    );
  }
  return value;
}

export const KALSHI_API_BASE =
  process.env.KALSHI_API_BASE_URL ||
  "https://trading-api.kalshi.com/trade-api/v2";

export const ANTHROPIC_API_KEY = () => requireEnv("ANTHROPIC_API_KEY");
