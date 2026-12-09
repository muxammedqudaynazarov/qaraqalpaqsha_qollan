import type { Metadata } from "next";
import { AuthorCard } from "@/components/AuthorCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { container } from "@/lib/server";

export const metadata: Metadata = pageMeta({ title: t.authors.title, description: t.authors.pageLead, path: paths.authors() });

/** Barcha mualliflar (nashr qilingan materiali borlar). */
export default async function AuthorsPage() {
  const authors = (await api.authors()) ?? [];

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.authors.title }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.authors.title}</h1>
      <p className="mt-2 text-muted">{t.authors.pageLead}</p>
      {authors.length === 0 ? <p className="mt-8 text-muted">{t.lists.empty}</p> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {authors.map((a) => <AuthorCard key={a.slug} author={a} />)}
        </div>
      )}
    </div>
  );
}
