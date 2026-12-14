import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { connection } from "next/server";
import { t } from "@/lib/i18n/kaa";
import { keywordVariants } from "@/lib/keywords";
import { safeSettings } from "@/lib/server";
import "./globals.css";

// Shriftlar o'z serverimizdan (Fontsource, latin-ext bilan: á ǵ ı ń ó ú) — Google'ga so'rov yo'q.

/** Umumiy metadata + Google/Yandex tasdiqlash kodlari (admin → Sazlawlar). */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await safeSettings();
  const description = settings?.site_description || t.site.tagline;

  return {
    // Nisbiy manzillar (canonical, og:url, muallif havolasi) to'liq URL'ga aylanadi.
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    // Bosh sahifa sarlavhasi va kalit so'zlari admin → Sazlawlar'dan (bo'lmasa — standart).
    title: { default: settings?.seo_title || `${t.site.name} — ${t.home.seoTitle}`, template: `%s — ${t.site.name}` },
    ...(settings?.seo_keywords?.length ? { keywords: keywordVariants(settings.seo_keywords) } : {}),
    description,
    applicationName: t.site.name,
    openGraph: { siteName: t.site.name, locale: "kaa", type: "website", title: t.site.name, description },
    verification: {
      ...(settings?.google_site_verification ? { google: settings.google_site_verification } : {}),
      ...(settings?.yandex_verification ? { yandex: settings.yandex_verification } : {}),
    },
  };
}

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
