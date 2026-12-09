import type { Metadata } from "next";
import { ListLink } from "@/components/ListLink";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: t.lists.recipes, path: paths.recipes() });

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const result = await api.recipes(page);
  const recipes = result?.data ?? [];

  return (
    <div className={`${container} max-w-[1040px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.recipes }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.recipes}</h1>
      <p className="mt-2 text-lg text-muted">{t.home.recipesLead}</p>
      {recipes.length === 0 && <p className="mt-8 text-muted">{t.lists.empty}</p>}
      <ul className="mt-6">
        {recipes.map((r) => <ListLink key={r.slug} href={paths.recipe(r.slug)} title={r.title} aside={r.language && <span className="font-mono text-xs text-subtle">{r.language.name}</span>} />)}
      </ul>
      <Pagination page={page} lastPage={result?.meta.last_page ?? 1} hrefFor={(n) => `${paths.recipes()}?page=${n}`} />
    </div>
  );
}
