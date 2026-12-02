import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n/kaa";
import { container } from "@/lib/server";

export const metadata: Metadata = { title: t.search.title, robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 100);
  const result = q.length >= 2 ? await api.search(q) : null;

  return (
    <div className={`${container} max-w-[1040px] py-10`}>
      <h1 className="text-4xl font-extrabold tracking-tight">{t.search.title}</h1>
      <div className="mt-6"><SearchBox id="q-page" large defaultValue={q} /></div>
      {q.length > 0 && q.length < 2 && <p className="mt-6 text-muted">{t.search.tooShort}</p>}
      {result && (
        <>
          <h2 className="mt-8 text-lg font-semibold text-muted">{t.search.resultsFor(q)}</h2>
          {result.results.length === 0 && <p className="mt-4 text-muted">{t.search.empty}</p>}
          <ul className="mt-2">
            {result.results.map((r) => (
              <li key={`${r.type}:${r.path}`} className="border-b border-line py-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-accent">{t.search.types[r.type]}</span>
                <h3 className="mt-1 text-lg font-bold"><Link href={r.path} className="text-ink no-underline hover:text-accent">{r.title}</Link></h3>
                {r.snippet && <p className="mt-1 text-[0.9375rem] text-muted">{r.snippet}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
