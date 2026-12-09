import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { Course } from "@/lib/types";

type CardCourse = Pick<Course, "slug" | "title" | "description" | "level" | "cover_url" | "lessons_count"> & { language?: Course["language"] };

/** Sabaqlıq kartochkasi: muqova rasmi (yoki til nomi yozilgan sokin plitka), sarlavha, qisqacha, daraja va darslar soni. */
export function CourseCard({ course: c, headingLevel = 2 }: { course: CardCourse; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      {c.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- media serverdagi rasm
        <img src={c.cover_url} alt="" loading="lazy" className="aspect-[16/9] w-full border-b border-line object-cover" />
      ) : (
        c.language && (
          <div aria-hidden="true" className="flex aspect-[16/9] items-center justify-center bg-code font-mono text-3xl font-bold text-[#9fd8cf]">
            {c.language.name}
          </div>
        )
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Heading className="text-xl font-bold leading-snug">
          <Link href={paths.course(c.slug)} className="text-ink no-underline hover:text-accent">{c.title}</Link>
        </Heading>
        {c.description && <p className="text-[0.9375rem] leading-relaxed text-muted">{c.description}</p>}
        <p className="mt-auto flex gap-4 pt-1 text-sm text-subtle">
          {c.level && <span>{t.course.levels[c.level] ?? c.level}</span>}
          <span>{t.language.lessonsCount(c.lessons_count)}</span>
        </p>
      </div>
    </article>
  );
}
