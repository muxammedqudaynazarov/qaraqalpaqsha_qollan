import { t } from "@/lib/i18n/kaa";

/** Telegram toparı: ochiq saytning pastki o'ng burchagida doim ko'rinadigan tugma (sozlamalardagi manzil). */
export function TelegramButton({ url }: { url?: string | null }) {
  if (!url) return null;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={t.nav.telegram} title={t.nav.telegram}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white no-underline shadow-lg shadow-[#0f172a]/20 transition-colors hover:bg-accent-dark hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 sm:bottom-7 sm:right-7">
      {/* qog'oz samolyot belgisi */}
      <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <path d="M21 4 3 11.2l6.3 2.2L18 7.5l-6.6 7.1 6.1 4.4L21 4Z" />
        <path d="m9.3 13.4.6 5.6 2.7-3.3" />
      </svg>
    </a>
  );
}
