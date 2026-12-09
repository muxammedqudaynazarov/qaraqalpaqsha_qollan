import type { Metadata } from "next";
import Link from "next/link";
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
      <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <li key={c.slug} className="flex flex-col gap-2 rounded-2xl border border-line p-5">
            <span className="self-start rounded-md bg-code px-2 py-0.5 font-mono text-[0.8125rem] text-[#9fd8cf]">{c.language.name}</span>
            <Link href={paths.course(c.slug)} className="text-xl font-bold text-ink no-underline hover:text-accent">{c.title}</Link>
            {c.description && <p className="text-[0.9375rem] leading-relaxed text-muted">{c.description}</p>}
            <p className="mt-auto text-sm text-subtle">{c.level && `${t.course.levels[c.level] ?? c.level} · `}{t.language.lessonsCount(c.lessons_count)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
