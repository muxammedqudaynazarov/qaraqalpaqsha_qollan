"use client";

import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { useAuthorsSearch } from "@/lib/admin/queries";
import type { AuthorChip } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { btn, inputClass } from "../ui";

const p = t.admin.authorPicker;
const clean = (name: string) => name.replace(/\s+/g, " ").trim();

/** API uchun: mavjud muallif — `{id}`, qo'lda yozilgan yangisi — `{name}` (backend topadi yoki yaratadi). */
export function toAuthorPayload(authors: AuthorChip[]): ({ id: number } | { name: string })[] {
  return authors.map((a) => (a.id ? { id: a.id } : { name: a.name }));
}

/**
 * Mualliflar: nomini qo'lda yozib Enter (yoki "Qosıw") — ro'yxatdan tanlash majburiy emas.
 * Yozayotganda saytdagi mos mualliflar taklif qilinadi. Tartibni o'zgartirish va olib tashlash mumkin.
 */
export function AuthorPicker({ value, onChange, disabled }: { value: AuthorChip[]; onChange: (next: AuthorChip[]) => void; disabled?: boolean }) {
  const [q, setQ] = useState("");
  const typed = clean(q);
  const found = useAuthorsSearch(typed);
  const has = (name: string, id?: number) => value.some((a) => (id && a.id === id) || a.name.toLowerCase() === name.toLowerCase());
  const suggestions = typed ? (found.data?.data ?? []).filter((a) => !has(a.name, a.id)) : [];

  const add = (author: AuthorChip) => {
    if (!clean(author.name) || has(author.name, author.id)) return;
    onChange([...value, { ...author, name: clean(author.name) }]);
    setQ("");
  };

  const move = (index: number) => {
    const next = [...value];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <ul className="flex flex-col gap-2">
          {value.map((a, i) => (
            <li key={a.id ?? `new-${a.name}`} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
              <AuthorAvatar name={a.name} url={a.avatar_url ?? null} size={24} />
              <span className="flex-1">{a.name}{!a.id && <span className="ml-2 text-xs text-subtle">({p.newAuthor})</span>}</span>
              {!disabled && i > 0 && <button type="button" className={btn.small} onClick={() => move(i)} aria-label={p.up}>↑</button>}
              {!disabled && <button type="button" className={btn.small} onClick={() => onChange(value.filter((_, j) => j !== i))}>{p.remove}</button>}
            </li>
          ))}
        </ul>
      )}
      {!disabled && (
        <div>
          <div className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={p.search} aria-label={p.search} className={inputClass}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault(); // formani yubormasin
                  add({ name: typed });
                }
              }} />
            <button type="button" className={btn.secondary} disabled={!typed} onClick={() => add({ name: typed })}>{p.add}</button>
          </div>
          <p className="mt-1 text-xs text-subtle">{p.hint}</p>
          {suggestions.length > 0 && (
            <ul className="mt-1 max-h-56 overflow-y-auto rounded-lg border border-line">
              {suggestions.map((a) => (
                <li key={a.id}>
                  <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface"
                    onClick={() => add({ id: a.id, slug: a.slug, name: a.name, avatar_url: a.avatar_url })}>
                    <AuthorAvatar name={a.name} url={a.avatar_url} size={22} /> {a.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
