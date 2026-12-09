import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { publicApiUrl } from "@/lib/admin/env";
import { authIcons } from "@/lib/authIcons";
import { t } from "@/lib/i18n/kaa";

export const metadata: Metadata = { title: t.auth.registerTitle, robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthScreen mode="register" apiUrl={publicApiUrl()} icons={authIcons()} next={typeof next === "string" ? next : undefined} />;
}
