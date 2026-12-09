import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReferenceSidebar } from "@/components/reference/ReferenceSidebar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const index = await api.reference((await params).lang);
  return index ? pageMeta({ title: `${index.language.name} ${t.language.reference.toLowerCase()}`, path: paths.referenceIndex(index.language.slug) }) : {};
}

export default async function ReferenceIndexPage({ params }: Props) {
  const index = await api.reference((await params).lang);
  if (!index) notFound();
  const lang = index.language.slug;

  return (
    <div className={`${container} flex flex-col gap-8 py-10 lg:flex-row lg:items-start lg:gap-10`}>
      {index.groups.length > 0 && <ReferenceSidebar index={index} />}
      <div className="min-w-0 flex-1">
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.references, href: paths.references() }, { label: index.language.name }]} />
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{index.language.name} {t.language.reference.toLowerCase()}</h1>
        {index.groups.length === 0 ? <p className="mt-6 text-muted">{t.language.noReference}</p> : <p className="mt-2 text-muted">{t.reference.pickTag}</p>}
        {index.groups.map((g) => (
          <section key={g.slug} id={g.slug} className="mt-10">
            <h2 className="text-2xl font-extrabold">{g.title}</h2>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
              {g.entries.map((e) => (
                <li key={e.slug} className="flex items-baseline gap-3 border-t border-[#eef1f4] py-2.5">
                  <Link href={paths.referenceEntry(lang, e.slug)} className="font-mono font-medium no-underline">{e.title}</Link>
                  {e.summary && <span className="text-sm text-muted">{e.summary}</span>}
                  {e.children.length > 0 && <span className="ml-auto shrink-0 text-xs text-subtle">{e.children.length} {t.reference.attributes.toLowerCase()}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
