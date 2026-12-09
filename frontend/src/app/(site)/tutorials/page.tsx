import type { Metadata } from "next";
import { CourseCard } from "@/components/CourseCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: t.lists.courses, description: t.lists.coursesLead, path: paths.courses() });

export default async function CoursesPage() {
  const courses = (await api.courses()) ?? [];

  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.courses }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.courses}</h1>
      <p className="mt-2 text-lg text-muted">{t.lists.coursesLead}</p>
      {courses.length === 0 && <p className="mt-8 text-muted">{t.lists.empty}</p>}
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => <li key={c.slug}><CourseCard course={c} /></li>)}
      </ul>
    </div>
  );
}
