import type { Metadata } from "next";
import Link from "next/link";
import { AuthorLine } from "@/components/AuthorLine";
import { notFound } from "next/navigation";
import { ContentRenderer, renderContent } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Chip } from "@/components/ui/Chip";
import { PrevNext } from "@/components/ui/PrevNext";
import { Toc } from "@/components/ui/Toc";
import { api } from "@/lib/api";
import { extractHeadings } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

type Props = { params: Promise<{ lang: string; entry: string }> };

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, entry } = await params;
  const data = await api.referenceEntry(lang, entry);
  return data ? { title: `${data.title} — ${data.language.name}`, description: data.summary ?? undefined } : {};
}

export default async function ReferenceEntryPage({ params }: Props) {
  const { lang, entry: entrySlug } = await params;
  const [entry, index] = await Promise.all([api.referenceEntry(lang, entrySlug), api.reference(lang)]);
  if (!entry || !index) notFound();

  const syntax = entry.syntax
    ? await renderContent(`<pre><code class="language-${entry.language.slug}">${escapeHtml(entry.syntax)}</code></pre>`)
    : null;
  const nav = (item: typeof entry.prev, label: string) => (item ? { href: paths.referenceEntry(lang, item.slug), label, title: item.title } : null);
  const toc = [...(syntax ? [{ id: "sintaksis", label: t.reference.syntax }] : []), ...extractHeadings(entry.body_html),
    ...(entry.browser_support ? [{ id: "brauzerler", label: t.reference.browsers }] : [])];

  return (
    <div className={`${container} flex flex-wrap items-start gap-10 py-10`}>
      <nav aria-label={index.language.name} className="flex min-w-[200px] flex-[0_1_230px] flex-col gap-4">
        {index.groups.map((g) => (
          <div key={g.slug} className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">{g.title}</span>
            <ul className="flex flex-col gap-0.5 font-mono text-sm">
              {g.entries.map((e) => (
                <li key={e.slug}>
                  <Link href={paths.referenceEntry(lang, e.slug)} aria-current={e.slug === entry.slug ? "page" : undefined}
                    className={`block rounded-md px-2.5 py-1.5 no-underline ${e.slug === entry.slug ? "bg-accent-soft font-medium text-accent" : "text-[#334155] hover:bg-surface"}`}>
                    {e.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <article className="min-w-0 flex-[999_1_560px]">
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.references, href: paths.references() }, { label: entry.language.name, href: paths.referenceIndex(lang) }, { label: entry.title }]} />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-4xl font-medium tracking-tight">{entry.title}</h1>
          {entry.summary && <Chip>{entry.summary}</Chip>}
        </div>
        <div className="mt-3"><AuthorLine authors={entry.authors} /></div>
        {syntax && (
          <section className="mt-8">
            <h2 id="sintaksis" className="mb-3 text-2xl font-extrabold">{t.reference.syntax}</h2>
            {syntax}
          </section>
        )}
        <div className="mt-8"><ContentRenderer html={entry.body_html} /></div>
        {entry.browser_support && (
          <section className="mt-10">
            <h2 id="brauzerler" className="mb-4 text-2xl font-extrabold">{t.reference.browsers}</h2>
            <ul className="flex flex-wrap gap-2.5">
              {Object.entries(entry.browser_support).map(([browser, level]) => (
                <li key={browser} className="flex min-w-[120px] flex-1 flex-col gap-1 rounded-xl border border-line px-4 py-3">
                  <span className="font-bold capitalize">{browser}</span>
                  <span className={`text-sm font-semibold ${level === "full" ? "text-accent" : "text-muted"}`}>{t.reference.support[level] ?? level}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {entry.related.length > 0 && (
          <section className="mt-8 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-muted">{t.reference.related}:</span>
            {entry.related.map((r) => (
              <Link key={r.slug} href={paths.referenceEntry(lang, r.slug)} className="rounded-md border border-[#d5dbe1] px-2 py-1 font-mono text-[0.8125rem] text-ink no-underline hover:border-accent">{r.title}</Link>
            ))}
          </section>
        )}
        <PrevNext mono prev={nav(entry.prev, t.content.prev)} next={nav(entry.next, t.content.next)} />
      </article>
      <aside className="sticky top-4 hidden min-w-[170px] flex-[0_1_190px] xl:block"><Toc items={toc} /></aside>
    </div>
  );
}
