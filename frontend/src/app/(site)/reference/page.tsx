import type { Metadata } from "next";
import { ReferenceLanguageList } from "@/components/reference/ReferenceLanguageList";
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
      <ReferenceLanguageList languages={languages} />
    </div>
  );
}
