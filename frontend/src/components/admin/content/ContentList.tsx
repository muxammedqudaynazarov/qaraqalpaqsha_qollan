"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { query, useStructure } from "@/lib/admin/queries";
import type { ContentItem, ContentStatus, Page } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { btn, formatDate, inputClass, Pager, StatusBadge } from "../ui";

const c = t.admin.content;

export function ContentList({ type, initialStatus = "" }: { type: ContentTypeKey; initialStatus?: ContentStatus | "" }) {
  const { client } = useAdmin();
  const me = useMe();
  const languages = useStructure("languages");
  const [filters, setFilters] = useState({ status: initialStatus as string, language: "", q: "", mine: false, page: 1 });
  const set = (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, page: 1, ...patch }));

  const list = useQuery({
    queryKey: ["content", type, filters],
    queryFn: () => client.get<Page<ContentItem>>(`/content/${type}${query({ ...filters, mine: filters.mine ? 1 : undefined })}`),
    placeholderData: keepPreviousData,
  });

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{CONTENT_TYPES[type].label}</h1>
        <Link href={`/dashboard/content/${type}/new`} className={`${btn.primary} no-underline hover:text-white`}>{t.admin.create}</Link>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input aria-label={t.admin.search} placeholder={t.admin.search} value={filters.q} onChange={(e) => set({ q: e.target.value })} className={`${inputClass} max-w-xs`} />
        <select aria-label={c.status} value={filters.status} onChange={(e) => set({ status: e.target.value })} className={`${inputClass} max-w-48`}>
          <option value="">{t.admin.all}</option>
          {Object.entries(t.admin.status).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {type !== "pages" && (
          <select aria-label={t.admin.fields.language_id} value={filters.language} onChange={(e) => set({ language: e.target.value })} className={`${inputClass} max-w-48`}>
            <option value="">{t.admin.all}</option>
            {languages.data?.map((l) => <option key={l.id} value={l.slug}>{String(l.name)}</option>)}
          </select>
        )}
        {isReviewer(me.data) && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.mine} onChange={(e) => set({ mine: e.target.checked })} /> {c.mine}</label>
        )}
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-subtle">
              <th className="py-2 pr-3">{t.admin.fields.title}</th>
              <th className="pr-3">{c.status}</th>
              {CONTENT_TYPES[type].hasAuthors && <th className="pr-3">{c.authors}</th>}
              <th>{c.updated}</th>
            </tr>
          </thead>
          <tbody>
            {list.data?.data.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="py-2.5 pr-3"><Link href={`/dashboard/content/${type}/${item.id}`} className="font-medium">{item.parent ? `${item.parent.title} › ${item.title}` : item.title}</Link></td>
                <td className="pr-3"><StatusBadge status={item.status} /></td>
                {CONTENT_TYPES[type].hasAuthors && <td className="pr-3 text-muted">{item.authors?.map((a) => a.name).join(", ") || "—"}</td>}
                <td className="text-muted">{formatDate(item.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.data?.data.length === 0 && <p className="mt-4 text-muted">{t.admin.empty}</p>}
      </div>
      <Pager meta={list.data?.meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
    </section>
  );
}
