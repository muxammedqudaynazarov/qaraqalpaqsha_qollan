"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { LanguageMark } from "@/components/LanguageMark";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { Language } from "@/lib/types";

const FILES: Record<string, string> = {
  html: "index.html", css: "style.css", javascript: "app.js", typescript: "app.ts", php: "index.php", python: "main.py",
  csharp: "Program.cs", cpp: "main.cpp", c: "main.c", sql: "query.sql", java: "Main.java", go: "main.go",
};

/**
 * Bosh sahifadagi tillar: chapda til yorliqlari, o'ngda tanlangan tilning kod namunasi, soni va havolalari.
 * Barcha panellar HTML'da bor (yashirinlari `hidden`) — qidiruv tizimlari har bir til havolasini ko'radi.
 * `snippets` — server tomonda rang berilgan namunalar (slug → HTML); bo'lmasa oddiy matn ko'rsatiladi.
 */
export function LanguageExplorer({ languages, snippets = {} }: { languages: Language[]; snippets?: Record<string, string> }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  if (languages.length === 0) return null;

  const select = (i: number) => {
    const next = (i + languages.length) % languages.length;
    setActive(next);
    tabs.current[next]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const moves: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: languages.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      select(moves[e.key]);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div role="tablist" aria-label={t.home.languagesTitle} className="flex gap-1 overflow-x-auto border-b border-line bg-surface p-2">
        {languages.map((l, i) => {
          const selected = i === active;
          return (
            <button
              key={l.slug}
              ref={(el) => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`lang-tab-${l.slug}`}
              aria-selected={selected}
              aria-controls={`lang-panel-${l.slug}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex shrink-0 grow basis-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent ${selected ? "bg-white shadow-[0_0_0_1px_var(--color-line)]" : "hover:bg-white/70"}`}
            >
              <LanguageMark slug={l.slug} name={l.name} />
              <span className={`pr-1 font-semibold ${selected ? "text-ink" : "text-muted"}`}>{l.name}</span>
            </button>
          );
        })}
      </div>
      {languages.map((l, i) => <Panel key={l.slug} language={l} hidden={i !== active} snippet={snippets[l.slug]} />)}
    </div>
  );
}

function Panel({ language: l, hidden, snippet }: { language: Language; hidden: boolean; snippet?: string }) {
  const lessons = l.stats?.lessons ?? 0;
  const entries = l.stats?.reference_entries ?? 0;
  const hasReference = !l.stats || entries > 0;

  return (
    <div role="tabpanel" id={`lang-panel-${l.slug}`} aria-labelledby={`lang-tab-${l.slug}`} hidden={hidden}>
      <div className="grid gap-8 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:p-8">
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight">{l.name}</h3>
            {l.category_label && <p className="mt-1 text-sm text-subtle">{l.category_label}</p>}
          </div>
          {l.short_description && <p className="text-[1.0625rem] leading-relaxed text-muted">{l.short_description}</p>}
          {l.stats && (
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-ink">
              {lessons > 0 && <span>{t.language.lessonsCount(lessons)}</span>}
              {entries > 0 && <span>{t.language.entriesCount(entries)}</span>}
              {lessons === 0 && entries === 0 && <span className="font-normal text-subtle">{t.home.comingSoon}</span>}
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            <Link href={paths.language(l.slug)} className="rounded-lg bg-accent px-4 py-2.5 font-semibold text-white no-underline hover:bg-accent-dark">{t.home.startTutorial}</Link>
            {hasReference && (
              <Link href={paths.referenceIndex(l.slug)} className="rounded-lg border border-line px-4 py-2.5 font-semibold text-ink no-underline hover:border-accent hover:text-accent">{t.home.openReference}</Link>
            )}
          </div>
        </div>
        {l.sample_snippet && (
          <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-code">
            <div className="border-b border-white/5 bg-code-bar px-4 py-2 font-mono text-[0.8125rem] text-[#8c99ad]">{FILES[l.slug] ?? l.slug}</div>
            {snippet ? (
              <div className="min-h-36 flex-1 overflow-x-auto px-5 py-4 font-mono text-sm leading-relaxed [&_pre]:!bg-transparent" dangerouslySetInnerHTML={{ __html: snippet }} />
            ) : (
              <pre className="min-h-36 flex-1 overflow-x-auto px-5 py-4 font-mono text-sm leading-relaxed text-[#e2e8f0]">{l.sample_snippet}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
