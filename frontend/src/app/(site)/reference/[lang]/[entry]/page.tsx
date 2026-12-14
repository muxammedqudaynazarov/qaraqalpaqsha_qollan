import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceEntryView } from "@/components/reference/ReferenceEntryView";
import { api } from "@/lib/api";
import { pageMeta } from "@/lib/seo";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

type Props = { params: Promise<{ lang: string; entry: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, entry } = await params;
  const data = await api.referenceEntry(lang, entry);
  return data ? pageMeta({ title: `${data.title} — ${t.reference.title(data.language.name)}`, description: data.summary, path: paths.referenceEntry(lang, entry), type: "article", authors: data.authors, keywords: data.keywords }) : {};
}

export default async function ReferenceEntryPage({ params }: Props) {
  const { lang, entry: slug } = await params;
  const [entry, index] = await Promise.all([api.referenceEntry(lang, slug), api.reference(lang)]);
  if (!entry || !index) notFound();

  return <ReferenceEntryView entry={entry} index={index} />;
}
