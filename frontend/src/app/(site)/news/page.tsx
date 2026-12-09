import type { Metadata } from "next";
import { ArticleCard } from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: t.lists.articles, description: t.lists.newsLead, path: paths.articles() });

type Props = { searchParams: Promise<{ page?: string; language?: string }> };

export default async function ArticlesPage({ searchParams }: Props) {
  const { page: rawPage, language } = await searchParams;
  const page = Math.max(1, Number(rawPage) || 1);
  const result = await api.articles(page, language);
  const articles = result?.data ?? [];

  return (
    <div className={`${container} max-w-[1040px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.articles }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.articles}</h1>
      <p className="mt-2 text-muted">{t.lists.newsLead}</p>
      {articles.length === 0 && <p className="mt-8 text-muted">{t.lists.empty}</p>}
      <div className="mt-8 flex flex-col gap-4">
        {articles.map((a) => <ArticleCard key={a.slug} article={a} />)}
      </div>
      <Pagination page={page} lastPage={result?.meta.last_page ?? 1}
        hrefFor={(n) => `${paths.articles()}?${new URLSearchParams({ page: String(n), ...(language ? { language } : {}) })}`} />
    </div>
  );
}
