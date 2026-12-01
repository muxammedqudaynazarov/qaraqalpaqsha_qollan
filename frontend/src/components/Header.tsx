import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

const NAV = [
  [paths.courses(), t.nav.sabaqliqlar],
  [paths.references(), t.nav.aniqlamaliqlar],
  [paths.articles(), t.nav.maqalalar],
  [paths.tasks(), t.nav.amaliyat],
  [paths.recipes(), t.nav.retseptler],
] as const;

export function Header({ telegramUrl }: { telegramUrl?: string | null }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3.5 sm:px-8">
        <Logo />
        <nav aria-label={t.nav.label} className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-medium">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="text-[#334155] no-underline hover:text-accent">{label}</Link>
          ))}
          {telegramUrl && (
            <a href={telegramUrl} rel="noopener noreferrer" target="_blank" className="text-[#334155] no-underline hover:text-accent">
              {t.nav.telegram}
            </a>
          )}
        </nav>
        <div className="w-full sm:ml-auto sm:w-64">
          <SearchBox id="q-top" />
        </div>
      </div>
    </header>
  );
}
