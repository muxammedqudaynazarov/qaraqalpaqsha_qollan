import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

export function Footer({ telegramUrl }: { telegramUrl?: string | null }) {
  const col = "flex min-w-[160px] flex-1 flex-col gap-2.5 text-[0.9375rem]";
  const link = "text-muted no-underline hover:text-accent";

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-wrap gap-10 px-5 pb-7 pt-14 sm:px-8">
        <div className="flex min-w-[240px] flex-[1.4] flex-col gap-3">
          <span className="text-xl font-extrabold tracking-tight">{t.site.name}</span>
          <p className="max-w-xs text-[0.9375rem] leading-relaxed text-muted">{t.site.tagline}</p>
        </div>
        <nav aria-label={t.footer.tutorials} className={col}>
          <h2 className="text-sm font-bold">{t.footer.tutorials}</h2>
          <Link className={link} href={paths.courses()}>{t.nav.sabaqliqlar}</Link>
          <Link className={link} href={paths.tasks()}>{t.nav.tapsirmalar}</Link>
        </nav>
        <nav aria-label={t.footer.references} className={col}>
          <h2 className="text-sm font-bold">{t.footer.references}</h2>
          <Link className={link} href={paths.references()}>{t.nav.qollanbalar}</Link>
          <Link className={link} href={paths.articles()}>{t.nav.janaliqlar}</Link>
        </nav>
        <nav aria-label={t.footer.about} className={col}>
          <h2 className="text-sm font-bold">{t.footer.about}</h2>
          <Link className={link} href={paths.page("about")}>{t.footer.aboutUs}</Link>
          <Link className={link} href={paths.page("help")}>{t.footer.help}</Link>
          <Link className={link} href={paths.page("terms")}>{t.footer.materials}</Link>
          <Link className={link} href={paths.page("privacy")}>{t.footer.privacy}</Link>
          {telegramUrl && <a className={link} href={telegramUrl} rel="noopener noreferrer" target="_blank">{t.nav.telegram}</a>}
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-2 border-t border-line px-5 py-5 text-sm text-subtle sm:px-8">
        <span>{t.site.copyright(new Date().getFullYear())}</span>
        <span>{t.site.copyNotice}</span>
      </div>
    </footer>
  );
}
