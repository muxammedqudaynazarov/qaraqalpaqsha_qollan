import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { Language } from "@/lib/types";

export function LanguageCard({ language }: { language: Language }) {
  return (
    <article className="flex min-w-0 flex-[1_1_260px] flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xl font-bold"><Link href={paths.language(language.slug)} className="text-ink no-underline hover:text-accent">{language.name}</Link></h3>
        {language.category_label && <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-muted">{language.category_label}</span>}
      </div>
      {language.sample_snippet && (
        <pre className="overflow-hidden rounded-lg bg-code px-3.5 py-2.5 font-mono text-[0.8125rem] text-[#e2e8f0]">{language.sample_snippet}</pre>
      )}
      {language.short_description && <p className="text-[0.9375rem] leading-relaxed text-muted">{language.short_description}</p>}
      <div className="mt-auto flex gap-5 text-sm font-semibold">
        <Link href={paths.language(language.slug)}>{t.language.tutorial}</Link>
        <Link href={paths.referenceIndex(language.slug)}>{t.language.reference}</Link>
      </div>
    </article>
  );
}
