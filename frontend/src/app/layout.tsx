import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { connection } from "next/server";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { t } from "@/lib/i18n/kaa";
import { safeSettings } from "@/lib/server";
import "./globals.css";

// Shriftlar o'z serverimizdan (Fontsource, latin-ext bilan: á ǵ ı ń ó ú) — Google'ga so'rov yo'q.

export const metadata: Metadata = {
  title: { default: `${t.site.name} — ${t.home.eyebrow}`, template: `%s — ${t.site.name}` },
  description: t.site.tagline,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Sahifalar so'rov vaqtida render qilinadi; API javoblari fetch keshida (tag'lar bilan) saqlanadi.
  await connection();
  const settings = await safeSettings();

  return (
    <html lang="kaa" className="antialiased">
      <body className="flex min-h-screen flex-col">
        <Header telegramUrl={settings?.telegram_url} />
        <main className="flex-1">{children}</main>
        <Footer telegramUrl={settings?.telegram_url} />
      </body>
    </html>
  );
}
