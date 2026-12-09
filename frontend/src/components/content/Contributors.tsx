import Link from "next/link";
import type { Contributor } from "@/lib/types";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

/** Matndagi [1], [2] belgilari — pastdagi ro'yxatga havola (Vikipediya izohlari kabi). */
export function ContribRefs({ numbers }: { numbers: number[] }) {
  if (numbers.length === 0) return null;
  return (
    <sup className="contrib-ref ml-1 whitespace-nowrap text-[0.6em] font-semibold">
      {numbers.map((n) => (
        <a key={n} href={`#contrib-${n}`} aria-label={t.contributors.ref(n)} className="no-underline">[{n}]</a>
      ))}
    </sup>
  );
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("uz-UZ") : null);

/** Material oxiridagi "Ózgeris kirgizgenler" ro'yxati. */
export function ContributorsList({ contributors }: { contributors: Contributor[] | undefined }) {
  if (!contributors?.length) return null;

  return (
    <section aria-labelledby="contributors" className="mt-12 border-t border-line pt-6">
      <h2 id="contributors" className="text-lg font-bold">{t.contributors.title}</h2>
      <p className="mt-1 text-sm text-muted">{t.contributors.lead}</p>
      <ol className="mt-4 flex flex-col gap-2 text-sm">
        {contributors.map((c) => (
          <li key={c.n} id={`contrib-${c.n}`} className="flex gap-2 scroll-mt-24 target:rounded-md target:bg-accent-soft">
            <span className="w-8 shrink-0 font-mono text-subtle">[{c.n}]</span>
            <span>
              {c.slug ? <Link href={paths.author(c.slug)} className="font-semibold">{displayName(c.name)}</Link> : <span className="font-semibold">{displayName(c.name)}</span>}
              {" — "}
              {c.parts.map((p) => `«${p.title}»`).join(", ")} {t.contributors.parts(c.parts.length)}
              {date(c.date) && <span className="text-subtle"> ({date(c.date)})</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
