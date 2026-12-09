import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: t.lists.references, description: t.lists.referencesLead, path: paths.references() });

export default async function ReferencesPage() {
  const languages = (await api.languages()) ?? [];

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.references }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.references}</h1>
      <p className="mt-2 text-lg text-muted">{t.lists.referencesLead}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {languages.map((l) => (
          <li key={l.slug}>
            <Link href={paths.referenceIndex(l.slug)} className="flex h-full flex-col gap-1 rounded-2xl border border-line p-5 text-ink no-underline hover:border-accent">
              <span className="text-xl font-bold">{l.name}</span>
              {l.short_description && <span className="text-[0.9375rem] text-muted">{l.short_description}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
