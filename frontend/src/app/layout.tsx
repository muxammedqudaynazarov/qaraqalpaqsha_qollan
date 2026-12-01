import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { t } from "@/lib/i18n/kaa";
import "./globals.css";

// Shriftlar o'z serverimizdan (Fontsource, latin-ext bilan: á ǵ ı ń ó ú) — Google'ga so'rov yo'q.

export const metadata: Metadata = {
  title: { default: `${t.site.name} — ${t.home.eyebrow}`, template: `%s — ${t.site.name}` },
  description: t.site.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kaa" className="antialiased">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
