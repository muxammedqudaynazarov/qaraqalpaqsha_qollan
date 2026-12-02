"use client";

import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { useAuthorsSearch } from "@/lib/admin/queries";
import type { AuthorChip } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { btn, inputClass } from "../ui";

const p = t.admin.authorPicker;

/** Tartiblangan mualliflar ro'yxati: qidirib qo'shish, o'chirish, yuqoriga surish. */
export function AuthorPicker({ value, onChange, disabled }: { value: AuthorChip[]; onChange: (next: AuthorChip[]) => void; disabled?: boolean }) {
  const [q, setQ] = useState("");
  const found = useAuthorsSearch(q);
  const chosen = new Set(value.map((a) => a.id));

  const move = (index: number) => {
    const next = [...value];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {value.map((a, i) => (
          <li key={a.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
            <AuthorAvatar name={a.name} url={a.avatar_url} size={24} />
            <span className="flex-1">{a.name}</span>
            {!disabled && i > 0 && <button type="button" className={btn.small} onClick={() => move(i)} aria-label={p.up}>↑</button>}
            {!disabled && <button type="button" className={btn.small} onClick={() => onChange(value.filter((x) => x.id !== a.id))}>{p.remove}</button>}
          </li>
        ))}
      </ul>
      {!disabled && (
        <div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={p.search} className={inputClass} aria-label={p.search} />
          {q.trim() !== "" && (
            <ul className="mt-1 max-h-56 overflow-y-auto rounded-lg border border-line">
              {found.data?.data.filter((a) => !chosen.has(a.id)).map((a) => (
                <li key={a.id}>
                  <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface"
                    onClick={() => { onChange([...value, { id: a.id, slug: a.slug, name: a.name, avatar_url: a.avatar_url }]); setQ(""); }}>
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
