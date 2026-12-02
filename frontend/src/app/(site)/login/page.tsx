import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { publicApiUrl } from "@/lib/admin/env";
import { t } from "@/lib/i18n/kaa";

export const metadata: Metadata = { title: t.auth.loginTitle, robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthScreen mode="login" apiUrl={publicApiUrl()} error={typeof error === "string" ? error : undefined} />;
}
