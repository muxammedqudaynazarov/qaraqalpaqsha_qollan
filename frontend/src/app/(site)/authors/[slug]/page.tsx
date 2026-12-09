import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { ListLink } from "@/components/ListLink";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { api } from "@/lib/api";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { pageMeta, profileLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await api.author((await params).slug);
  if (!author) return {};
  const titles = [...author.articles, ...author.lessons, ...author.reference_entries, ...author.recipes, ...author.tasks].map((x) => x.title);
  return pageMeta({
    title: author.name,
    description: t.authors.metaDescription(author.name, author.published_count, titles, author.bio),
    path: paths.author(author.slug),
    type: "profile",
    image: author.avatar_url,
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

  const links = Object.entries(author.links ?? {}).filter(([, url]) => url) as [keyof typeof t.authors.links, string][];

  return (
    <>
      <JsonLd data={profileLd(author)} />
      <div className={`${container} max-w-[1000px] py-10`}>
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.authors.title }, { label: displayName(author.name) }]} />
        <header className="mt-6 flex flex-wrap items-center gap-5">
          <AuthorAvatar name={author.name} url={author.avatar_url} size={88} />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight">{displayName(author.name)}</h1>
            {author.bio && <p className="mt-2 max-w-2xl leading-relaxed text-muted">{author.bio}</p>}
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <span className="text-subtle">{t.authors.materials(author.published_count)}</span>
              {links.map(([key, url]) => (
                <a key={key} href={url} rel="noopener noreferrer nofollow" target="_blank">{t.authors.links[key] ?? key}</a>
              ))}
            </p>
          </div>
        </header>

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
      </div>
    </>
  );
}
