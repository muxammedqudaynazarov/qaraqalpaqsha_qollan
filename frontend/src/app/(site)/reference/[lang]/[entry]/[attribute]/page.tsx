import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceEntryView } from "@/components/reference/ReferenceEntryView";
import { api } from "@/lib/api";
import { pageMeta } from "@/lib/seo";
import { paths } from "@/lib/paths";

type Props = { params: Promise<{ lang: string; entry: string; attribute: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, entry, attribute } = await params;
  const data = await api.referenceAttribute(lang, entry, attribute);
  return data ? pageMeta({ title: `${data.title} — ${data.parent?.title ?? ""} ${data.language.name}`.trim(), description: data.summary, path: paths.referenceAttribute(lang, entry, attribute), type: "article", authors: data.authors }) : {};
}

/** Teg atributi sahifasi: `/reference/html/a/href`. */
export default async function ReferenceAttributePage({ params }: Props) {
  const { lang, entry, attribute } = await params;
  const [data, index] = await Promise.all([api.referenceAttribute(lang, entry, attribute), api.reference(lang)]);
  if (!data || !index) notFound();

  return <ReferenceEntryView entry={data} index={index} />;
}
