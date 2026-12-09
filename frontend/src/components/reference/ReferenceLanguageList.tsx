import Link from "next/link";
import { LanguageMark } from "@/components/LanguageMark";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { Language } from "@/lib/types";

/** Qollanbalar ro'yxati: faqat qollanba yozuvi bor tillar, har birida yozuv va atribut soni. */
export function ReferenceLanguageList({ languages }: { languages: Language[] }) {
  const shown = languages.filter((l) => !l.stats || l.stats.reference_entries > 0);
  if (shown.length === 0) return <p className="mt-8 text-muted">{t.lists.empty}</p>;

  return (
    <ul className="mt-8 divide-y divide-line border-y border-line">
      {shown.map((l) => (
        <li key={l.slug}>
          <Link href={paths.referenceIndex(l.slug)} className="group -mx-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-1.5 rounded-xl px-3 py-5 text-ink no-underline hover:bg-surface sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <LanguageMark slug={l.slug} name={l.name} size="lg" />
            <span className="min-w-0">
              <span className="block text-xl font-bold group-hover:text-accent">{l.name}</span>
              {l.short_description && <span className="mt-0.5 block text-muted">{l.short_description}</span>}
            </span>
            {l.stats && (
              <span className="col-start-2 flex gap-4 text-sm text-subtle sm:col-start-auto sm:flex-col sm:items-end sm:gap-0.5">
                <span className="font-semibold text-ink">{t.language.entriesCount(l.stats.reference_entries)}</span>
                {l.stats.attributes > 0 && <span>{t.reference.attributesCount(l.stats.attributes)}</span>}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
