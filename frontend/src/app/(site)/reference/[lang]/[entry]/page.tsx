import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceEntryView } from "@/components/reference/ReferenceEntryView";
import { api } from "@/lib/api";
import { authorsMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; entry: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, entry } = await params;
  const data = await api.referenceEntry(lang, entry);
  return data ? { title: `${data.title} — ${data.language.name}`, description: data.summary ?? undefined, authors: authorsMeta(data.authors) } : {};
}

export default async function ReferenceEntryPage({ params }: Props) {
  const { lang, entry: slug } = await params;
  const [entry, index] = await Promise.all([api.referenceEntry(lang, slug), api.reference(lang)]);
  if (!entry || !index) notFound();

  return <ReferenceEntryView entry={entry} index={index} />;
}
