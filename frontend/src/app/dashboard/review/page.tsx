"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProviders";
import { formatDate } from "@/components/admin/ui";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import type { ContentItem, Page } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const TYPES = Object.keys(CONTENT_TYPES) as ContentTypeKey[];
const r = t.admin.review;

/** Barcha turlardagi `in_review` kontent bitta ro'yxatda (eng eskisi birinchi). */
export default function ReviewPage() {
  const { client } = useAdmin();
  const results = useQueries({
    queries: TYPES.map((type) => ({
      queryKey: ["content", type, { status: "in_review", review: true }],
      queryFn: () => client.get<Page<ContentItem>>(`/content/${type}?status=in_review&per_page=50`),
    })),
  });

  const rows = results
    .flatMap((res, i) => (res.data?.data ?? []).map((item) => ({ type: TYPES[i], item })))
    .sort((a, b) => (a.item.updated_at ?? "").localeCompare(b.item.updated_at ?? ""));
  const loading = results.some((res) => res.isPending);

  return (
    <section>
      <h1 className="text-2xl font-extrabold">{r.title}</h1>
      <p className="mt-1 text-muted">{r.lead}</p>
      {loading ? <p className="mt-6 text-muted">{t.admin.loading}</p> : rows.length === 0 ? <p className="mt-6 text-muted">{r.empty}</p> : (
        <table className="mt-6 w-full text-sm">
          <thead><tr className="text-left text-subtle"><th className="py-2 pr-3">{r.type}</th><th className="pr-3">{t.admin.fields.title}</th><th className="pr-3">{r.author}</th><th>{t.admin.content.updated}</th></tr></thead>
          <tbody>
            {rows.map(({ type, item }) => (
              <tr key={`${type}-${item.id}`} className="border-t border-line">
                <td className="py-2.5 pr-3 text-muted">{CONTENT_TYPES[type].label}</td>
                <td className="pr-3"><Link href={`/dashboard/content/${type}/${item.id}`} className="font-medium">{item.title}</Link></td>
                <td className="pr-3">{item.author?.name ?? "—"}</td>
                <td className="text-muted">{formatDate(item.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
