"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { formatDate, Pager } from "@/components/admin/ui";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { query } from "@/lib/admin/queries";
import type { EditSuggestion, Page, SuggestionStatus as Status } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { SuggestionStatus } from "./SuggestionStatus";

const s = t.admin.suggestions;
const TABS: Status[] = ["pending", "accepted", "rejected"];

/** Takliflar ro'yxati: muharrir — hammasi, volontyor — o'zinikilar (backend shunday qaytaradi). */
export function SuggestionsList() {
  const { client } = useAdmin();
  const me = useMe();
  const [status, setStatus] = useState<Status>("pending");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["suggestions", status, page],
    queryFn: () => client.get<Page<EditSuggestion>>(`/suggestions${query({ status, page: page > 1 ? page : undefined })}`),
    placeholderData: keepPreviousData,
  });
  const rows = list.data?.data ?? [];

  return (
    <section>
      <h1 className="text-2xl font-extrabold">{s.title}</h1>
      <p className="mt-1 text-muted">{isReviewer(me.data) ? s.lead : s.mineLead}</p>
      <div role="tablist" className="mt-5 flex gap-1 border-b border-line">
        {TABS.map((tab) => (
          <button key={tab} type="button" role="tab" aria-selected={tab === status} onClick={() => { setStatus(tab); setPage(1); }}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold ${tab === status ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            {s.tabs[tab]}
          </button>
        ))}
      </div>
      {list.isPending ? <p className="mt-6 text-muted">{t.admin.loading}</p> : rows.length === 0 ? <p className="mt-6 text-muted">{s.empty}</p> : (
        <table className="mt-4 w-full text-sm">
          <thead><tr className="text-left text-subtle"><th className="py-2 pr-3">{s.material}</th><th className="pr-3">{s.changed}</th><th className="pr-3">{s.user}</th><th className="pr-3">{s.date}</th><th /></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id} className="border-t border-line">
                <td className="py-2.5 pr-3">
                  <Link href={paths.adminSuggestion(x.id)} className="font-medium">{x.target?.title ?? s.deleted}</Link>
                  <span className="block text-xs text-subtle">{isContentType(x.type) ? CONTENT_TYPES[x.type].label : x.type}</span>
                </td>
                <td className="pr-3 text-muted">{x.fields.map((f) => (t.admin.fields[f as keyof typeof t.admin.fields] as string) ?? f).join(", ")}</td>
                <td className="pr-3">{x.user?.name ?? "—"}</td>
                <td className="pr-3 text-muted">{formatDate(x.created_at)}</td>
                <td><SuggestionStatus status={x.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager meta={list.data?.meta} onPage={setPage} />
    </section>
  );
}
