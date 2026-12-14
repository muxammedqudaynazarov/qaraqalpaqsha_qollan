import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageMark } from "@/components/LanguageMark";
import { ReferenceIndexList } from "@/components/reference/ReferenceIndexList";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang;
  const [index, language] = await Promise.all([api.reference(lang), api.language(lang)]);
  return index ? pageMeta({
    title: t.reference.title(index.language.name),
    description: t.reference.metaDescription(index.language.name),
    path: paths.referenceIndex(index.language.slug),
    keywords: language?.keywords,
  }) : {};
}

export default async function ReferenceIndexPage({ params }: Props) {
  const index = await api.reference((await params).lang);
  if (!index) notFound();

  const entries = index.groups.reduce((n, g) => n + g.entries.length, 0);
  const attributes = index.groups.reduce((n, g) => n + g.entries.reduce((m, e) => m + e.children.length, 0), 0);

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.references, href: paths.references() }, { label: index.language.name }]} />
      <div className="mt-5 flex items-center gap-4">
        <LanguageMark slug={index.language.slug} name={index.language.name} size="lg" />
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">{t.reference.title(index.language.name)}</h1>
          {entries > 0 && <p className="mt-1 text-muted">{t.reference.indexLead(entries, attributes)}</p>}
        </div>
      </div>
      {entries === 0 ? <p className="mt-6 text-muted">{t.language.noReference}</p> : <ReferenceIndexList index={index} />}
    </div>
  );
}
