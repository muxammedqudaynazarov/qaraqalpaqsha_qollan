import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await api.article((await params).slug);
  return article ? { title: article.title, description: article.excerpt ?? undefined } : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await api.article((await params).slug);
  if (!article) notFound();

  return (
    <article className={`${container} max-w-[860px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.articles, href: paths.articles() }, { label: article.title }]} />
      <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight">{article.title}</h1>
      {article.published_at && <p className="mt-3 text-sm text-subtle"><time dateTime={article.published_at}>{new Date(article.published_at).toLocaleDateString("uz-UZ")}</time></p>}
      {article.excerpt && <p className="mt-4 text-lg text-muted">{article.excerpt}</p>}
      <div className="mt-8"><ContentRenderer html={article.body_html ?? ""} /></div>
    </article>
  );
}
