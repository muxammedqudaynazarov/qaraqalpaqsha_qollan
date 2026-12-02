import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { connection } from "next/server";
import { t } from "@/lib/i18n/kaa";
import "./globals.css";

// Shriftlar o'z serverimizdan (Fontsource, latin-ext bilan: á ǵ ı ń ó ú) — Google'ga so'rov yo'q.

export const metadata: Metadata = {
  // Nisbiy manzillar (muallif sahifasi havolasi va b.) to'liq URL'ga aylanadi.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: `${t.site.name} — ${t.home.eyebrow}`, template: `%s — ${t.site.name}` },
  description: t.site.tagline,
};

/** Faqat html/body: ochiq sayt `(site)`, kirish `(auth)`, admin `admin` o'z qobig'iga ega. */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Sahifalar so'rov vaqtida render qilinadi; API javoblari fetch keshida (tag'lar bilan) saqlanadi.
  await connection();

  return (
    <html lang="kaa" className="antialiased">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
