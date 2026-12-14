import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { courseLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

type Props = { params: Promise<{ course: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await api.course((await params).course);
  return course ? pageMeta({ title: course.title, description: course.description, path: paths.course(course.slug), image: course.cover_url, keywords: course.keywords }) : {};
}

export default async function CoursePage({ params }: Props) {
  const course = await api.course((await params).course);
  if (!course) notFound();
  const lessons = course.lessons ?? [];

  return (
    <>
      <JsonLd data={courseLd({ title: course.title, description: course.description, path: paths.course(course.slug), image: course.cover_url })} />
      <div className={`${container} py-10`}>
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.courses, href: paths.courses() }, { label: course.title }]} />
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-extrabold tracking-tight">{course.title}</h1>
            {course.description && <p className="mt-2 max-w-3xl text-lg text-muted">{course.description}</p>}
            {lessons[0] && (
              <Link href={paths.lesson(course.slug, lessons[0].slug)} className="mt-6 inline-flex h-12 items-center rounded-xl bg-accent px-6 font-semibold text-white no-underline hover:bg-accent-dark hover:text-white">
                {t.course.start}
              </Link>
            )}
          </div>
          {course.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element -- media serverdagi rasm
            <img src={course.cover_url} alt="" className="aspect-[16/9] w-full rounded-2xl border border-line object-cover lg:w-[28rem]" />
          )}
        </div>
        <h2 className="mt-10 text-2xl font-extrabold">{t.course.contents}</h2>
        <ol className="mt-4 max-w-3xl">
          {lessons.map((l) => (
            <li key={l.slug} className="flex gap-4 border-t border-line py-4">
              <span className="w-8 flex-none font-mono text-sm text-subtle">{String(l.position).padStart(2, "0")}</span>
              <div>
                <Link href={paths.lesson(course.slug, l.slug)} className="font-semibold text-ink no-underline hover:text-accent">{l.title}</Link>
                {l.summary && <p className="mt-1 text-[0.9375rem] text-muted">{l.summary}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
