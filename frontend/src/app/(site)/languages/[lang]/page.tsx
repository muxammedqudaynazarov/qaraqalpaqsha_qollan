import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const language = await api.language((await params).lang);
  return language ? pageMeta({ title: language.name, description: language.short_description, path: paths.language(language.slug) }) : {};
}

export default async function LanguagePage({ params }: Props) {
  const language = await api.language((await params).lang);
  if (!language) notFound();

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: language.name }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{language.name}</h1>
      {language.short_description && <p className="mt-2 text-lg text-muted">{language.short_description}</p>}
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-extrabold">{t.language.courses}</h2>
          {language.courses.length === 0 && <p className="mt-3 text-muted">{t.language.noCourses}</p>}
          <ul className="mt-4 flex flex-col gap-3">
            {language.courses.map((c) => (
              <li key={c.slug} className="rounded-xl border border-line p-5">
                <Link href={paths.course(c.slug)} className="text-lg font-bold text-ink no-underline hover:text-accent">{c.title}</Link>
                {c.description && <p className="mt-1 text-[0.9375rem] text-muted">{c.description}</p>}
                <p className="mt-2 text-sm text-subtle">{t.language.lessonsCount(c.lessons_count)}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-extrabold">{t.language.referenceGroups}</h2>
          {language.reference_groups.length === 0 && <p className="mt-3 text-muted">{t.language.noReference}</p>}
          <ul className="mt-4 flex flex-col gap-3">
            {language.reference_groups.map((g) => (
              <li key={g.slug} className="rounded-xl border border-line p-5">
                <Link href={`${paths.referenceIndex(language.slug)}#${g.slug}`} className="text-lg font-bold text-ink no-underline hover:text-accent">{g.title}</Link>
                <p className="mt-2 text-sm text-subtle">{t.language.entriesCount(g.entries_count)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
