import type { Metadata } from "next";
import Link from "next/link";
import { AuthorLine } from "@/components/AuthorLine";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

export const metadata: Metadata = { title: t.lists.articles };

type Props = { searchParams: Promise<{ page?: string; language?: string }> };

export default async function ArticlesPage({ searchParams }: Props) {
  const { page: rawPage, language } = await searchParams;
  const page = Math.max(1, Number(rawPage) || 1);
  const result = await api.articles(page, language);
  const articles = result?.data ?? [];

  return (
    <div className={`${container} max-w-[900px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.articles }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.articles}</h1>
      {articles.length === 0 && <p className="mt-8 text-muted">{t.lists.empty}</p>}
      {articles.map((a) => (
        <article key={a.slug} className="flex flex-col gap-2 border-b border-line py-6">
          <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-subtle">
            {a.languages.map((l) => <span key={l.slug} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono font-medium text-accent-dark">{l.name}</span>)}
            {a.published_at && <time dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("uz-UZ")}</time>}
          </div>
          <h2 className="text-xl font-bold"><Link href={paths.article(a.slug)} className="text-ink no-underline hover:text-accent">{a.title}</Link></h2>
          {a.excerpt && <p className="leading-relaxed text-muted">{a.excerpt}</p>}
          <AuthorLine authors={a.authors} compact />
        </article>
      ))}
      <Pagination page={page} lastPage={result?.meta.last_page ?? 1}
        hrefFor={(n) => `${paths.articles()}?${new URLSearchParams({ page: String(n), ...(language ? { language } : {}) })}`} />
    </div>
  );
}
