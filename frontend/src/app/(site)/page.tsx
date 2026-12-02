import Link from "next/link";
import { AuthorCard } from "@/components/AuthorCard";
import { AuthorLine } from "@/components/AuthorLine";
import { LanguageCard } from "@/components/LanguageCard";
import { ListLink } from "@/components/ListLink";
import { SearchBox } from "@/components/SearchBox";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { api } from "@/lib/api";
import { highlight } from "@/lib/highlight";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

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
  const { languages, latest_articles: articles, recipes, tasks, authors, settings } = home;

  return (
    <>
      <section className="border-b border-line bg-hero">
        <div className={`${container} flex flex-wrap items-center gap-12 py-16 lg:py-20`}>
          <div className="flex min-w-0 flex-[1.2_1_480px] flex-col gap-5">
            <span className="self-start rounded-full bg-[#ddf0ec] px-3 py-1.5 text-[13px] font-semibold text-accent">{t.home.eyebrow}</span>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              {t.home.titleStart} <span className="text-accent">{t.home.titleAccent}</span> {t.home.titleEnd}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{t.home.lead}</p>
            <div className="max-w-xl"><SearchBox id="q-hero" large /></div>
            {settings.popular_searches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <span>{t.search.popular}</span>
                {settings.popular_searches.map((p) => (
                  <Link key={p.path} href={p.path} className="rounded-md border border-[#d5dbe1] bg-white px-2.5 py-1 font-mono text-[13px] text-ink no-underline hover:border-accent">{p.label}</Link>
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-[1_1_400px] overflow-hidden rounded-2xl border border-[#1e2b3f] bg-code" aria-hidden="true">
            <div className="flex gap-1 bg-code-bar px-3 pt-2.5 font-mono text-[13px]">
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

      <section className={`${container} pb-10 pt-16`}>
        <h2 className="text-3xl font-extrabold tracking-tight">{t.home.languagesTitle}</h2>
        <p className="mt-2 text-[17px] text-muted">{t.home.languagesLead}</p>
        <div className="mt-8 flex flex-wrap gap-5">
          {languages.map((l) => <LanguageCard key={l.slug} language={l} />)}
        </div>
      </section>

      <section className={`${container} flex flex-wrap items-start gap-10 pb-16 pt-6`}>
        <div className="min-w-0 flex-[2_1_560px]">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight">{t.home.latestArticles}</h2>
            <Link href={paths.articles()} className="text-[15px] font-semibold">{t.home.allArticles}</Link>
          </div>
          {articles.length === 0 && <p className="mt-4 text-muted">{t.lists.empty}</p>}
          {articles.map((a) => (
            <article key={a.slug} className="flex flex-col gap-2 border-b border-line py-5">
              <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-subtle">
                {a.languages.map((l) => <span key={l.slug} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono font-medium text-accent-dark">{l.name}</span>)}
                {a.published_at && <time dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("uz-UZ")}</time>}
              </div>
              <h3 className="text-xl font-bold leading-snug"><Link href={paths.article(a.slug)} className="text-ink no-underline hover:text-accent">{a.title}</Link></h3>
              {a.excerpt && <p className="leading-relaxed text-muted">{a.excerpt}</p>}
              <AuthorLine authors={a.authors} compact />
            </article>
          ))}
        </div>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <div className="rounded-2xl border border-line p-6">
            <h2 className="text-xl font-extrabold">{t.home.recipesTitle}</h2>
            <p className="mb-3 mt-1 text-sm text-subtle">{t.home.recipesLead}</p>
            <ul>{recipes.map((r) => <ListLink key={r.slug} href={paths.recipe(r.slug)} title={r.title} aside={r.language && <span className="font-mono text-xs text-subtle">{r.language.name}</span>} />)}</ul>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <h2 className="text-xl font-extrabold">{t.home.tasksTitle}</h2>
            <p className="mb-3 mt-1 text-sm text-subtle">{t.home.tasksLead}</p>
            <ul>{tasks.map((x) => <ListLink key={x.slug} href={paths.task(x.slug)} title={x.title} aside={<DifficultyBadge value={x.difficulty} />} />)}</ul>
          </div>
        </aside>
      </section>

      {authors.length > 0 && (
        <section className={`${container} pb-16`}>
          <h2 className="text-2xl font-extrabold tracking-tight">{t.authors.title}</h2>
          <p className="mt-1 text-muted">{t.authors.homeLead}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {authors.map((a) => <AuthorCard key={a.slug} author={a} />)}
          </div>
        </section>
      )}

      {settings.telegram_url && (
        <section className={`${container} pb-20`}>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-ink px-8 py-10 sm:px-11">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="text-3xl font-extrabold tracking-tight text-white">{t.home.communityTitle}</h2>
              <p className="mt-2 text-[17px] leading-relaxed text-[#cbd5e1]">{t.home.communityLead}</p>
            </div>
            <a href={settings.telegram_url} rel="noopener noreferrer" target="_blank" className="inline-flex h-13 items-center rounded-xl bg-[#9fd8cf] px-6 font-bold text-ink no-underline hover:bg-[#bfe7e0] hover:text-ink">
              {t.home.communityButton}
            </a>
          </div>
        </section>
      )}
    </>
  );
}
