import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const index = await api.reference((await params).lang);
  return index ? { title: `${index.language.name} ${t.language.reference.toLowerCase()}` } : {};
}

export default async function ReferenceIndexPage({ params }: Props) {
  const index = await api.reference((await params).lang);
  if (!index) notFound();

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.references, href: paths.references() }, { label: index.language.name }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{index.language.name} {t.language.reference.toLowerCase()}</h1>
      {index.groups.length === 0 && <p className="mt-6 text-muted">{t.language.noReference}</p>}
      {index.groups.map((g) => (
        <section key={g.slug} id={g.slug} className="mt-10">
          <h2 className="text-2xl font-extrabold">{g.title}</h2>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {g.entries.map((e) => (
              <li key={e.slug} className="flex items-baseline gap-3 border-t border-[#eef1f4] py-2.5">
                <Link href={paths.referenceEntry(index.language.slug, e.slug)} className="font-mono font-medium no-underline">{e.title}</Link>
                {e.summary && <span className="text-sm text-muted">{e.summary}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
