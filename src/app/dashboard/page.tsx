import { cookies } from "next/headers";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const isAuthenticated = !!cookieStore.get("kalshi_token")?.value;

  return <DashboardShell isAuthenticated={isAuthenticated} />;
}
