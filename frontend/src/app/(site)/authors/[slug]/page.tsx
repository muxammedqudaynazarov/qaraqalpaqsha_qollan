import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentCourse, ProfileAside, ProfileHeader, ProfileTimeline } from "@/components/authors/AuthorProfile";
import { ListLink } from "@/components/ListLink";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { api } from "@/lib/api";
import { authorSummary, currentOf } from "@/lib/authorProfile";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import type { AuthorDetail } from "@/lib/types";
import { pageMeta, profileLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

type Props = { params: Promise<{ slug: string }> };

/** Anketadan tuzilgan tayyor matn — sahifada, meta description va JSON-LD da bir xil. */
const summaryOf = (author: AuthorDetail) => authorSummary(author);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await api.author((await params).slug);
  if (!author) return {};
  const name = displayName(author.name);
  return pageMeta({
    title: author.headline ? `${name} — ${author.headline}` : name,
    description: summaryOf(author).slice(0, 300),
    path: paths.author(author.slug),
    type: "profile",
    image: author.avatar_url,
    keywords: [name, ...author.skills, ...author.topics],
  });
}

function Section({ title, children, count }: { title: string; children: React.ReactNode; count: number }) {
  if (count === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold">{title}</h2>
      <ul className="mt-3">{children}</ul>
    </section>
  );
}

export default async function AuthorPage({ params }: Props) {
  const author = await api.author((await params).slug);
  if (!author) notFound();
  const summary = summaryOf(author);
  const course = currentCourse(author);
  const study = author.status === "student" ? currentOf(author.education) : undefined;

  return (
    <>
      <JsonLd data={profileLd(author, { summary, topics: author.topics })} />
      <div className={`${container} max-w-[1100px] py-10`}>
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.authors.title, href: paths.authors() }, { label: displayName(author.name) }]} />
        <div className="mt-6"><ProfileHeader author={author} /></div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <main className="min-w-0">
            {author.bio && (
              <section>
                <h2 className="text-xl font-extrabold">{t.authors.profile.about}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{author.bio}</p>
              </section>
            )}
            <ProfileTimeline title={t.authors.profile.education}
              items={author.education.map((e) => ({ title: e.school, detail: e.field, start: e.start, end: e.end }))}
              current={(i) => (author.education[i] === study ? course : null)} />
            <ProfileTimeline title={t.authors.profile.experience}
              items={author.experience.map((e) => ({ title: e.org, detail: e.role, start: e.start, end: e.end }))} />

            <Section title={t.authors.articles} count={author.articles.length}>
              {author.articles.map((a) => <ListLink key={a.slug} href={paths.article(a.slug)} title={a.title} />)}
            </Section>
            <Section title={t.authors.lessons} count={author.lessons.length}>
              {author.lessons.map((l) => (
                <ListLink key={`${l.course.slug}/${l.slug}`} href={paths.lesson(l.course.slug, l.slug)} title={l.title}
                  aside={<Link href={paths.course(l.course.slug)} className="text-xs text-subtle">{l.course.title}</Link>} />
              ))}
            </Section>
            <Section title={t.authors.referenceEntries} count={author.reference_entries.length}>
              {author.reference_entries.map((e) => (
                <ListLink key={`${e.language.slug}/${e.parent?.slug ?? ""}/${e.slug}`}
                  href={e.parent ? paths.referenceAttribute(e.language.slug, e.parent.slug, e.slug) : paths.referenceEntry(e.language.slug, e.slug)}
                  title={e.parent ? `${e.parent.title} ${e.title}` : e.title}
                  aside={<span className="font-mono text-xs text-subtle">{e.language.name}</span>} />
              ))}
            </Section>
            <Section title={t.authors.recipes} count={author.recipes.length}>
              {author.recipes.map((r) => <ListLink key={r.slug} href={paths.recipe(r.slug)} title={r.title} />)}
            </Section>
            <Section title={t.authors.tasks} count={author.tasks.length}>
              {author.tasks.map((x) => <ListLink key={x.slug} href={paths.task(x.slug)} title={x.title} aside={<DifficultyBadge value={x.difficulty} />} />)}
            </Section>
          </main>
          <ProfileAside author={author} summary={summary} />
        </div>
      </div>
    </>
  );
}
