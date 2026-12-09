"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProviders";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import type { Dashboard, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

export default function DashboardPage() {
  const { client } = useAdmin();
  const me = useMe();
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: () => client.get<One<Dashboard>>("/dashboard").then((r) => r.data) });
  const d = dashboard.data;
  const reviewQueue = d ? Object.values(d.in_review).reduce((a, b) => a + b, 0) : 0;

  return (
    <section>
      <h1 className="text-2xl font-extrabold">{t.admin.dashboard.title(me.data?.name ?? "")}</h1>
      {!d ? <p className="mt-4 text-muted">{t.admin.loading}</p> : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={t.admin.dashboard.myDrafts} value={d.my_drafts} />
            {isReviewer(me.data) && <Stat label={t.admin.dashboard.inReview} value={reviewQueue} href="/dashboard/review" />}
            <Stat label={t.admin.dashboard.published} value={Object.values(d.published).reduce((a, b) => a + b, 0)} />
            {(d.pending_suggestions > 0 || isReviewer(me.data)) && <Stat label={t.admin.dashboard.pendingSuggestions} value={d.pending_suggestions} href="/dashboard/suggestions" />}
          </div>
          <h2 className="mt-10 text-lg font-bold">{t.admin.dashboard.byType}</h2>
          <table className="mt-3 w-full max-w-xl text-sm">
            <thead><tr className="text-left text-subtle"><th className="py-2">{t.admin.dashboard.type}</th><th>{t.admin.status.in_review}</th><th>{t.admin.status.published}</th></tr></thead>
            <tbody>
              {(Object.keys(CONTENT_TYPES) as ContentTypeKey[]).map((key) => (
                <tr key={key} className="border-t border-line">
                  <td className="py-2"><Link href={`/dashboard/content/${key}`}>{CONTENT_TYPES[key].label}</Link></td>
                  <td>{d.in_review[key] ?? 0}</td>
                  <td>{d.published[key] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <>
      <span className="block text-3xl font-extrabold">{value}</span>
      <span className="text-sm text-muted">{label}</span>
    </>
  );
  return href
    ? <Link href={href} className="rounded-xl border border-line p-5 text-ink no-underline hover:border-accent">{body}</Link>
    : <div className="rounded-xl border border-line p-5">{body}</div>;
}
