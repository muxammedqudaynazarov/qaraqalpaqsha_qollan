import type { Metadata } from "next";
import Link from "next/link";
import { ListLink } from "@/components/ListLink";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Pagination } from "@/components/ui/Pagination";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: t.lists.tasks, description: t.home.tasksLead, path: paths.tasks() });

const LEVELS = ["ansat", "orta", "quramali"];

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ page?: string; difficulty?: string }> }) {
  const { page: rawPage, difficulty: raw } = await searchParams;
  const page = Math.max(1, Number(rawPage) || 1);
  const difficulty = raw && LEVELS.includes(raw) ? raw : undefined;
  const result = await api.tasks(page, difficulty);
  const tasks = result?.data ?? [];
  const filter = (value?: string) => `rounded-full border px-3 py-1 text-sm no-underline ${value === difficulty ? "border-accent bg-accent-soft font-semibold text-accent-dark" : "border-line text-muted hover:border-accent"}`;

  return (
    <div className={`${container} max-w-[1040px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.tasks }]} />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{t.lists.tasks}</h1>
      <p className="mt-2 text-lg text-muted">{t.home.tasksLead}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={paths.tasks()} className={filter(undefined)}>{t.lists.allDifficulties}</Link>
        {LEVELS.map((l) => <Link key={l} href={`${paths.tasks()}?difficulty=${l}`} className={filter(l)}>{t.difficulty[l]}</Link>)}
      </div>
      {tasks.length === 0 && <p className="mt-8 text-muted">{t.lists.empty}</p>}
      <ul className="mt-6">
        {tasks.map((x) => <ListLink key={x.slug} href={paths.task(x.slug)} title={x.title} aside={<DifficultyBadge value={x.difficulty} />} />)}
      </ul>
      <Pagination page={page} lastPage={result?.meta.last_page ?? 1}
        hrefFor={(n) => `${paths.tasks()}?${new URLSearchParams({ page: String(n), ...(difficulty ? { difficulty } : {}) })}`} />
    </div>
  );
}
