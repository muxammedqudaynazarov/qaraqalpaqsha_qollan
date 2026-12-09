"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { ReferenceIndex } from "@/lib/types";

type Entry = ReferenceIndex["groups"][number]["entries"][number];

const letterOf = (e: Entry) => {
  const ch = e.slug.charAt(0).toUpperCase();
  return /\p{L}/u.test(ch) ? ch : "#";
};

const matches = (e: Entry, q: string) =>
  !q || [e.title, e.slug, e.summary ?? "", ...e.children.map((c) => c.title)].some((s) => s.toLocaleLowerCase().includes(q));

function byLetter(entries: Entry[]) {
  const blocks: { letter: string; entries: Entry[] }[] = [];
  for (const e of entries) {
    const letter = letterOf(e);
    const last = blocks.at(-1);
    if (last?.letter === letter) last.entries.push(e);
    else blocks.push({ letter, entries: [e] });
  }
  return blocks;
}

/** Til qollanbasining lug'atga o'xshash ko'rsatkichi: izlash, harf bo'yicha o'tish, harf bloklari. */
export function ReferenceIndexList({ index }: { index: ReferenceIndex }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const q = query.trim().toLocaleLowerCase();
  const lang = index.language.slug;

  const groups = index.groups
    .map((g) => ({ ...g, blocks: byLetter(g.entries.filter((e) => matches(e, q))) }))
    .filter((g) => g.blocks.length > 0);
  const letters = new Map<string, string>();
  for (const g of groups) for (const b of g.blocks) if (!letters.has(b.letter)) letters.set(b.letter, `${g.slug}-${b.letter}`);

  return (
    <div className="mt-6">
      <div className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-white/95 py-3 backdrop-blur sm:flex-row sm:items-center sm:gap-5">
        <label htmlFor={inputId} className="sr-only">{t.reference.filterLabel}</label>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.reference.filterLabel}
          className="w-full rounded-lg border border-line px-3.5 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft sm:max-w-72"
        />
        <nav aria-label={t.reference.letters} className="flex flex-wrap gap-0.5">
          {[...letters].map(([letter, id]) => (
            <a key={letter} href={`#${id}`} className="inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1 font-mono text-sm font-semibold text-muted no-underline hover:bg-accent-soft hover:text-accent-dark">{letter}</a>
          ))}
        </nav>
      </div>

      {groups.length === 0 && <p className="mt-8 text-muted">{t.reference.nothingFound}</p>}
      {groups.map((g) => (
        <section key={g.slug} id={g.slug} className="mt-8 scroll-mt-20">
          {index.groups.length > 1 && <h2 className="mb-5 text-2xl font-extrabold tracking-tight">{g.title}</h2>}
          <div className="gap-12 md:columns-2 xl:columns-3">
            {g.blocks.map((b) => (
              <div key={b.letter} id={`${g.slug}-${b.letter}`} className="mb-8 break-inside-avoid scroll-mt-20">
                <h3 className="mb-1 border-b border-line pb-1.5 font-mono text-2xl font-bold text-accent">{b.letter}</h3>
                <ul>
                  {b.entries.map((e) => (
                    <li key={e.slug}>
                      <Link href={paths.referenceEntry(lang, e.slug)} className="group -mx-2 block rounded-md px-2 py-2 no-underline hover:bg-surface">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-mono font-semibold text-accent-dark group-hover:text-accent">{e.title}</span>
                          {e.children.length > 0 && <span className="shrink-0 text-xs text-subtle">{t.reference.attributesCount(e.children.length)}</span>}
                        </span>
                        {e.summary && <span className="mt-0.5 block text-sm leading-snug text-muted">{e.summary}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
