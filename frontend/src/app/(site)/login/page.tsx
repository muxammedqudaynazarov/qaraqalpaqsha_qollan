import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { publicApiUrl } from "@/lib/admin/env";
import { authIcons } from "@/lib/authIcons";
import { t } from "@/lib/i18n/kaa";

export const metadata: Metadata = { title: t.auth.loginTitle, robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return <AuthScreen mode="login" apiUrl={publicApiUrl()} icons={authIcons()} error={typeof error === "string" ? error : undefined} next={typeof next === "string" ? next : undefined} />;
}
