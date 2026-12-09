import type { Metadata } from "next";
import Link from "next/link";
import { AuthorCard } from "@/components/AuthorCard";
import { LanguageExplorer } from "@/components/home/LanguageExplorer";
import { NewsCard } from "@/components/home/NewsCard";
import { TaskCard } from "@/components/home/TaskCard";
import { SearchBox } from "@/components/SearchBox";
import { api } from "@/lib/api";
import { highlight } from "@/lib/highlight";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";
import { websiteLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

/** Bosh sahifa canonical manzili (sarlavha root layout'dagi standart). */
export const metadata: Metadata = { alternates: { canonical: "/" } };

const SAMPLE = `<!DOCTYPE html>
<html lang="kaa">
<head>
  <title>Meniń birinshi betim</title>
</head>
<body>
  <h1>Sálem, dúnya!</h1>
  <p>Men HTML úyrenip atırman.</p>
</body>
</html>`;

export default async function Home() {
  const [home, sample] = await Promise.all([api.home(), highlight(SAMPLE, "html")]);
  if (!home) throw new Error("home missing");
  const { languages, latest_articles: articles, tasks, authors, settings } = home;
  const snippets = Object.fromEntries(await Promise.all(
    languages.filter((l) => l.sample_snippet).map(async (l) => [l.slug, await highlight(l.sample_snippet!, l.slug)] as const),
  ));

  return (
    <>
      <JsonLd data={websiteLd()} />
      <section className="border-b border-line bg-hero">
        <div className={`${container} flex flex-wrap items-center gap-12 py-16 lg:py-20`}>
          <div className="flex min-w-0 flex-[1.2_1_480px] flex-col gap-5">
            <span className="self-start rounded-full bg-[#ddf0ec] px-3 py-1.5 text-[0.8125rem] font-semibold text-accent">{t.home.eyebrow}</span>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              {t.home.titleStart} <span className="text-accent">{t.home.titleAccent}</span> {t.home.titleEnd}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{t.home.lead}</p>
            <div className="max-w-xl"><SearchBox id="q-hero" large /></div>
            {settings.popular_searches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <span>{t.search.popular}</span>
                {settings.popular_searches.map((p) => (
                  <Link key={p.path} href={p.path} className="rounded-md border border-[#d5dbe1] bg-white px-2.5 py-1 font-mono text-[0.8125rem] text-ink no-underline hover:border-accent">{p.label}</Link>
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-[1_1_400px] overflow-hidden rounded-2xl border border-[#1e2b3f] bg-code" aria-hidden="true">
            <div className="flex gap-1 bg-code-bar px-3 pt-2.5 font-mono text-[0.8125rem]">
              <span className="rounded-t-lg bg-code px-3.5 py-2 text-[#e2e8f0]">index.html</span>
              <span className="px-3.5 py-2 text-[#8c99ad]">style.css</span>
              <span className="px-3.5 py-2 text-[#8c99ad]">app.js</span>
            </div>
            <div className="overflow-x-auto px-5 py-4 font-mono text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: sample }} />
            <div className="m-3 mt-0 rounded-lg bg-white px-4 py-3.5">
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">{t.content.output}</div>
              <div className="font-serif text-2xl font-bold text-[#111]">Sálem, dúnya!</div>
              <div className="mt-1 font-serif text-[#111]">Men HTML úyrenip atırman.</div>
            </div>
          </div>
        </div>
      </section>

      <section className={`${container} pb-14 pt-16`}>
        <h2 className="text-3xl font-extrabold tracking-tight">{t.home.languagesTitle}</h2>
        <p className="mt-2 text-[1.0625rem] text-muted">{t.home.languagesLead}</p>
        <div className="mt-8"><LanguageExplorer languages={languages} snippets={snippets} /></div>
      </section>

      {articles.length > 0 && (
        <section className={`${container} pb-16`}>
          <SectionHead title={t.home.latestArticles} href={paths.articles()} more={t.home.allArticles} />
          <div className="mt-6 grid gap-5 sm:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))]">
            {articles.map((a) => <NewsCard key={a.slug} article={a} />)}
          </div>
        </section>
      )}

      {tasks.length > 0 && (
        <section className="border-y border-line bg-surface">
          <div className={`${container} py-14`}>
            <SectionHead title={t.home.tasksTitle} lead={t.home.tasksLead} href={paths.tasks()} more={t.home.allTasks} />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tasks.map((x) => <TaskCard key={x.slug} task={x} />)}
            </div>
          </div>
        </section>
      )}

      {authors.length > 0 && (
        <section className={`${container} py-16`}>
          <SectionHead title={t.authors.title} lead={t.authors.homeLead} href={paths.authors()} more={t.authors.all} />
          <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {authors.map((a) => <AuthorCard key={a.slug} author={a} />)}
          </div>
        </section>
      )}
    </>
  );
}

function SectionHead({ title, lead, href, more }: { title: string; lead?: string; href: string; more: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
        {lead && <p className="mt-1 text-muted">{lead}</p>}
      </div>
      <Link href={href} className="text-[0.9375rem] font-semibold">{more}</Link>
    </div>
  );
}
