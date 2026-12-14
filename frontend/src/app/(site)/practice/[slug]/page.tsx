import { ContribRefs, ContributorsList } from "@/components/content/Contributors";
import { KeywordTags } from "@/components/content/KeywordTags";
import { marksFor } from "@/lib/contributors";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorLine } from "@/components/AuthorLine";
import { SuggestEditLink } from "@/components/SuggestEditLink";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { api } from "@/lib/api";
import { pageMeta } from "@/lib/seo";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const task = await api.task((await params).slug);
  return task ? pageMeta({ title: task.title, path: paths.task(task.slug), type: "article", authors: task.authors, keywords: task.keywords }) : {};
}

export default async function TaskPage({ params }: Props) {
  const task = await api.task((await params).slug);
  if (!task) notFound();
  const marks = marksFor(task.contributors);

  return (
    <article className={`${container} max-w-[1000px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.tasks, href: paths.tasks() }, { label: task.title }]} />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{task.title}<ContribRefs numbers={marks.title} /></h1>
        <DifficultyBadge value={task.difficulty} />
        {task.language && <span className="font-mono text-sm text-subtle">{task.language.name}</span>}
      </div>
      <div className="mt-3"><AuthorLine authors={task.authors} /></div>
      <div className="mt-8"><ContentRenderer html={task.body_html ?? ""}  marks={marks.headings} /></div>
      {task.solution_html && (
        <details className="mt-8 rounded-xl border border-line p-5">
          <summary className="cursor-pointer font-semibold text-accent">{t.lists.solution}</summary>
          <div className="mt-4"><ContentRenderer html={task.solution_html} /></div>
        </details>
      )}
      <KeywordTags keywords={task.keywords} />
      <ContributorsList contributors={task.contributors} />
      <SuggestEditLink type="tasks" id={task.id} />
    </article>
  );
}
