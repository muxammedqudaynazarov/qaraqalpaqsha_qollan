"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { kaaSlug } from "@/lib/admin/editor/html";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { ReferenceIndex } from "@/lib/types";

type Current = { entry?: string; attribute?: string };

const norm = (s: string) => kaaSlug(s).replace(/-/g, "");

/**
 * Qollanba sidebar'i (htmlbook.ru kabi): guruhlar → teglar; atributi bor teg — accordion.
 * Joriy teg (yoki joriy atributning tegi) ochiq turadi; ▸ tugmasi qo'lda ochadi/yopadi; qidiruv filtrlaydi.
 */
export function ReferenceSidebar({ index, current = {} }: { index: ReferenceIndex; current?: Current }) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const lang = index.language.slug;
  const q = norm(query);

  const groups = useMemo(() => index.groups.map((g) => ({
    ...g,
    entries: g.entries.flatMap((e) => {
      if (!q) return [{ ...e, matchedChildren: null as null | typeof e.children }];
      const selfMatch = norm(e.title).includes(q) || norm(e.slug).includes(q);
      const children = e.children.filter((c) => norm(c.title).includes(q) || norm(c.slug).includes(q));
      if (!selfMatch && children.length === 0) return [];
      return [{ ...e, matchedChildren: children.length ? children : null }];
    }),
  })).filter((g) => g.entries.length > 0), [index.groups, q]);

  return (
    <div className="w-full lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:pr-2">
      <button type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}
        className="mb-3 flex w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-sm font-semibold lg:hidden">
        {t.reference.contents} <span aria-hidden="true">{mobileOpen ? "▴" : "▾"}</span>
      </button>
      <div className={`${mobileOpen ? "block" : "hidden"} lg:block`}>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t.reference.filterLabel} placeholder={t.reference.filterLabel}
          className="mb-4 h-9 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-accent" />
        <nav aria-label={t.reference.contents} className="flex flex-col gap-5">
          {groups.length === 0 && <p className="text-sm text-muted">{t.reference.nothingFound}</p>}
          {groups.map((g) => (
            <section key={g.slug}>
              <h2 className="mb-1.5 px-2 text-xs font-bold uppercase tracking-wider text-muted">{g.title}</h2>
              <ul className="flex flex-col gap-px font-mono text-[0.875rem]">
                {g.entries.map((e) => {
                  const isCurrent = current.entry === e.slug;
                  const hasChildren = e.children.length > 0;
                  const open = hasChildren && (e.matchedChildren !== null || (toggled[e.slug] ?? isCurrent));
                  const children = e.matchedChildren ?? e.children;
                  const listId = `attrs-${g.slug}-${e.slug}`;
                  const active = isCurrent && !current.attribute;

                  return (
                    <li key={e.slug}>
                      <div className={`flex items-center rounded-md ${active ? "bg-accent-soft" : "hover:bg-surface"}`}>
                        <Link href={paths.referenceEntry(lang, e.slug)} aria-current={active ? "page" : undefined}
                          className={`min-w-0 flex-1 truncate px-2.5 py-1.5 no-underline ${active ? "font-semibold text-accent-dark" : isCurrent ? "font-semibold text-ink" : "text-[#334155]"}`}>
                          {e.title}
                        </Link>
                        {hasChildren && (
                          <button type="button" aria-expanded={open} aria-controls={listId} aria-label={t.reference.toggleAttributes(e.title)}
                            onClick={() => setToggled({ ...toggled, [e.slug]: !open })}
                            className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded text-subtle hover:bg-white hover:text-accent">
                            <span aria-hidden="true" className={`inline-block transition-transform ${open ? "rotate-90" : ""}`}>▸</span>
                          </button>
                        )}
                      </div>
                      {open && (
                        <ul id={listId} className="mb-1 ml-3 flex flex-col gap-px border-l border-line pl-2">
                          {children.map((c) => {
                            const here = isCurrent && current.attribute === c.slug;
                            return (
                              <li key={c.slug}>
                                <Link href={paths.referenceAttribute(lang, e.slug, c.slug)} aria-current={here ? "page" : undefined}
                                  className={`block truncate rounded-md px-2.5 py-1 text-[0.8125rem] no-underline ${here ? "bg-accent-soft font-semibold text-accent-dark" : "text-muted hover:bg-surface hover:text-ink"}`}>
                                  {c.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </div>
  );
}
