import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { api } from "@/lib/api";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";
import { paths } from "@/lib/paths";

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await api.page((await params).page);
  return page ? pageMeta({ title: page.title, path: paths.page(page.slug), keywords: page.keywords }) : {};
}

export default async function StaticPage({ params }: Props) {
  const page = await api.page((await params).page);
  if (!page) notFound();

  return (
    <article className={`${container} max-w-[1000px] py-10`}>
      <h1 className="text-4xl font-extrabold tracking-tight">{page.title}</h1>
      <div className="mt-8"><ContentRenderer html={page.body_html} /></div>
    </article>
  );
}
