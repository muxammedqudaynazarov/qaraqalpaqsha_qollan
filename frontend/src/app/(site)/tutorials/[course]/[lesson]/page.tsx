import { ContribRefs, ContributorsList } from "@/components/content/Contributors";
import { KeywordTags } from "@/components/content/KeywordTags";
import { marksFor } from "@/lib/contributors";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorLine } from "@/components/AuthorLine";
import { SuggestEditLink } from "@/components/SuggestEditLink";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PrevNext } from "@/components/ui/PrevNext";
import { Toc } from "@/components/ui/Toc";
import { api } from "@/lib/api";
import { articleLd, pageMeta } from "@/lib/seo";
import { extractHeadings, lessonProgress } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { JsonLd } from "@/components/JsonLd";

type Props = { params: Promise<{ course: string; lesson: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course, lesson } = await params;
  const data = await api.lesson(course, lesson);
  return data ? pageMeta({ title: `${data.title} — ${data.course.title}`, description: data.summary, path: paths.lesson(course, lesson), type: "article", publishedTime: data.published_at, authors: data.authors, keywords: data.keywords }) : {};
}

export default async function LessonPage({ params }: Props) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const [lesson, course] = await Promise.all([api.lesson(courseSlug, lessonSlug), api.course(courseSlug)]);
  if (!lesson || !course) notFound();
  const marks = marksFor(lesson.contributors);

  const nav = (item: typeof lesson.prev, label: string) =>
    item ? { href: paths.lesson(course.slug, item.slug), label: `${label} · ${t.course.lesson(item.position ?? 0)}`, title: item.title } : null;
  const { current, total, percent: progress } = lessonProgress(course.lessons ?? [], lesson.slug);

  return (
    <>
      <JsonLd data={articleLd({ type: "TechArticle", title: lesson.title, description: lesson.summary, path: paths.lesson(courseSlug, lessonSlug), publishedTime: lesson.published_at, authors: lesson.authors, keywords: lesson.keywords })} />
      <div className="bg-ink text-white">
        <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-4`}>
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-[#9fd8cf] px-2.5 py-1 font-mono text-[0.9375rem] font-medium text-ink">{course.language.name}</span>
            <Link href={paths.course(course.slug)} className="text-lg font-bold text-white no-underline hover:text-[#cbd5e1]">{course.title}</Link>
          </div>
          <div className="flex min-w-[220px] flex-[0_1_320px] items-center gap-3 text-sm text-[#cbd5e1]">
            <span className="whitespace-nowrap">{t.course.progress(current, total)}</span>
            <div role="img" aria-label={`${progress}%`} className="h-2 flex-1 overflow-hidden rounded-full bg-[#2a3a52]">
              <div className="h-full rounded-full bg-[#9fd8cf]" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>
      <div className={`${container} flex flex-wrap items-start gap-10 py-10`}>
        <nav aria-label={t.course.contents} className="flex min-w-[210px] flex-[0_1_250px] flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">{t.course.contents}</span>
          <ol className="flex flex-col gap-0.5 text-[0.9375rem]">
            {(course.lessons ?? []).map((l) => {
              const current = l.slug === lesson.slug;
              return (
                <li key={l.slug}>
                  <Link href={paths.lesson(course.slug, l.slug)} aria-current={current ? "page" : undefined}
                    className={`flex gap-2.5 rounded-lg px-2.5 py-2 no-underline ${current ? "bg-accent-soft font-semibold text-accent" : "text-[#334155] hover:bg-surface"}`}>
                    <span className="w-5 flex-none font-mono text-[0.8125rem] text-subtle">{String(l.position).padStart(2, "0")}</span>{l.title}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
        <article className="min-w-0 flex-[999_1_560px]">
          <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.courses, href: paths.courses() }, { label: course.title, href: paths.course(course.slug) }, { label: t.course.lesson(lesson.position) }]} />
          <p className="mt-5 text-sm font-semibold text-accent">{t.course.lesson(lesson.position)}</p>
          <h1 className="mt-1 text-4xl font-extrabold leading-tight tracking-tight">{lesson.title}<ContribRefs numbers={marks.title} /></h1>
          <div className="mt-3"><AuthorLine authors={lesson.authors} /></div>
          <div className="mt-6"><ContentRenderer html={lesson.body_html} marks={marks.headings} /></div>
          <KeywordTags keywords={lesson.keywords} />
          <ContributorsList contributors={lesson.contributors} />
          <SuggestEditLink type="lessons" id={lesson.id} />
          <PrevNext prev={nav(lesson.prev, t.content.prev)} next={nav(lesson.next, t.content.next)} />
        </article>
        <aside className="sticky top-4 hidden min-w-[170px] flex-[0_1_190px] xl:block">
          <Toc items={extractHeadings(lesson.body_html)} />
        </aside>
      </div>
    </>
  );
}
