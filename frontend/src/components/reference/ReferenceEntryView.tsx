import Link from "next/link";
import { AuthorLine } from "@/components/AuthorLine";
import { ContentRenderer, renderContent } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Chip } from "@/components/ui/Chip";
import { PrevNext } from "@/components/ui/PrevNext";
import { Toc } from "@/components/ui/Toc";
import { extractHeadings } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import type { ReferenceEntry, ReferenceIndex } from "@/lib/types";
import { ReferenceSidebar } from "./ReferenceSidebar";

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Teg yoki atribut sahifasi: chapda accordion sidebar, o'rtada matn, o'ngda "Usı bette". */
export async function ReferenceEntryView({ entry, index }: { entry: ReferenceEntry; index: ReferenceIndex }) {
  const lang = entry.language.slug;
  const parent = entry.parent;
  const syntax = entry.syntax
    ? await renderContent(`<pre><code class="language-${lang}">${escapeHtml(entry.syntax)}</code></pre>`)
    : null;

  // Teg sahifasida — qo'shni teglar, atribut sahifasida — shu tegning boshqa atributlari.
  const hrefOf = (slug: string) => (parent ? paths.referenceAttribute(lang, parent.slug, slug) : paths.referenceEntry(lang, slug));
  const nav = (item: typeof entry.prev, label: string) => (item ? { href: hrefOf(item.slug), label, title: item.title } : null);
  const toc = [
    ...(syntax ? [{ id: "sintaksis", label: t.reference.syntax }] : []),
    ...extractHeadings(entry.body_html),
    ...(entry.attributes.length ? [{ id: "teg-atributlari", label: t.reference.attributes }] : []),
    ...(entry.browser_support ? [{ id: "brauzerler", label: t.reference.browsers }] : []),
  ];

  return (
    <div className={`${container} flex flex-col gap-8 py-10 lg:flex-row lg:items-start lg:gap-10`}>
      <ReferenceSidebar index={index} current={parent ? { entry: parent.slug, attribute: entry.slug } : { entry: entry.slug }} />
      <article className="min-w-0 flex-1">
        <Breadcrumbs items={[
          { label: t.nav.home, href: "/" },
          { label: t.lists.references, href: paths.references() },
          { label: entry.language.name, href: paths.referenceIndex(lang) },
          ...(parent ? [{ label: parent.title, href: paths.referenceEntry(lang, parent.slug) }] : []),
          { label: entry.title },
        ]} />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-4xl font-medium tracking-tight">{entry.title}</h1>
          {parent && <Link href={paths.referenceEntry(lang, parent.slug)} className="no-underline"><Chip mono>{t.reference.attributeOf(parent.title)}</Chip></Link>}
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
        {entry.attributes.length > 0 && (
          <section className="mt-10">
            <h2 id="teg-atributlari" className="mb-4 text-2xl font-extrabold">{t.reference.attributes}</h2>
            <ul className="overflow-hidden rounded-xl border border-line">
              {entry.attributes.map((a) => (
                <li key={a.slug} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line px-4 py-3 first:border-t-0">
                  <Link href={paths.referenceAttribute(lang, entry.slug, a.slug)} className="min-w-28 font-mono font-medium no-underline">{a.title}</Link>
                  {a.summary && <span className="text-sm text-muted">{a.summary}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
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
      <aside className="sticky top-4 hidden min-w-[170px] flex-[0_1_200px] xl:block"><Toc items={toc} /></aside>
    </div>
  );
}
