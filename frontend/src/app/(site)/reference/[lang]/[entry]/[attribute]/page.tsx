import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceEntryView } from "@/components/reference/ReferenceEntryView";
import { api } from "@/lib/api";
import { pageMeta } from "@/lib/seo";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

type Props = { params: Promise<{ lang: string; entry: string; attribute: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, entry, attribute } = await params;
  const data = await api.referenceAttribute(lang, entry, attribute);
  return data ? pageMeta({ title: `${data.title} — ${data.parent ? `${data.parent.title} — ` : ""}${t.reference.title(data.language.name)}`, description: data.summary, path: paths.referenceAttribute(lang, entry, attribute), type: "article", authors: data.authors, keywords: data.keywords }) : {};
}

/** Teg atributi sahifasi: `/reference/html/a/href`. */
export default async function ReferenceAttributePage({ params }: Props) {
  const { lang, entry, attribute } = await params;
  const [data, index] = await Promise.all([api.referenceAttribute(lang, entry, attribute), api.reference(lang)]);
  if (!data || !index) notFound();

  return <ReferenceEntryView entry={data} index={index} />;
}
