import { safeSettings } from "@/lib/server";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Ochiq sayt qobig'i: header, kontent, footer (Telegram manzili sozlamalardan). */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await safeSettings();

  return (
    <>
      <Header telegramUrl={settings?.telegram_url} />
      <main className="flex-1">{children}</main>
      <Footer telegramUrl={settings?.telegram_url} />
    </>
  );
}
