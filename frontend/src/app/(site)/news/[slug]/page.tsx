import { ContribRefs, ContributorsList } from "@/components/content/Contributors";
import { KeywordTags } from "@/components/content/KeywordTags";
import { marksFor } from "@/lib/contributors";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorLine } from "@/components/AuthorLine";
import { SuggestEditLink } from "@/components/SuggestEditLink";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { articleLd, pageMeta } from "@/lib/seo";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { JsonLd } from "@/components/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await api.article((await params).slug);
  return article ? pageMeta({ title: article.title, description: article.excerpt, path: paths.article(article.slug), type: "article", publishedTime: article.published_at, authors: article.authors, image: article.cover_url, keywords: article.keywords }) : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await api.article((await params).slug);
  if (!article) notFound();
  const marks = marksFor(article.contributors);

  return (
    <>
      <JsonLd data={articleLd({ type: "NewsArticle", title: article.title, description: article.excerpt, path: paths.article(article.slug), publishedTime: article.published_at, authors: article.authors, image: article.cover_url, keywords: article.keywords })} />
      <article className={`${container} max-w-[1000px] py-10`}>
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.articles, href: paths.articles() }, { label: article.title }]} />
        <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight">{article.title}<ContribRefs numbers={marks.title} /></h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <AuthorLine authors={article.authors} />
          {article.published_at && <p className="text-sm text-subtle"><time dateTime={article.published_at}>{new Date(article.published_at).toLocaleDateString("uz-UZ")}</time></p>}
        </div>
        {article.excerpt && <p className="mt-4 text-lg text-muted">{article.excerpt}</p>}
        <div className="mt-8"><ContentRenderer html={article.body_html ?? ""}  marks={marks.headings} /></div>
        <KeywordTags keywords={article.keywords} />
        <ContributorsList contributors={article.contributors} />
        <SuggestEditLink type="articles" id={article.id} />
      </article>
    </>
  );
}
