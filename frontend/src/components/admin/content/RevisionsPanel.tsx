"use client";

import { useQuery } from "@tanstack/react-query";
import type { Revision } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { btn, formatDate } from "../ui";

/** Versiyalar tarixi; muharrir/admin istalganini tiklaydi. */
export function RevisionsPanel({ type, id, canRestore, onRestore }: { type: string; id: number; canRestore: boolean; onRestore: (revisionId: number) => void }) {
  const { client } = useAdmin();
  const revisions = useQuery({
    queryKey: ["revisions", type, id],
    queryFn: () => client.get<{ data: Revision[] }>(`/content/${type}/${id}/revisions`).then((r) => r.data),
  });

  return (
    <details className="rounded-xl border border-line p-4">
      <summary className="cursor-pointer font-semibold">{t.admin.content.revisions}</summary>
      {revisions.data?.length === 0 && <p className="mt-3 text-sm text-muted">{t.admin.content.noRevisions}</p>}
      <ul className="mt-3 flex flex-col gap-2">
        {revisions.data?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 text-sm">
            <span>{formatDate(r.created_at)}</span>
            <span className="text-muted">{r.user?.name ?? "—"}</span>
            {typeof r.snapshot?.title === "string" && <span className="truncate text-subtle">«{r.snapshot.title}»</span>}
            {canRestore && <button type="button" className={btn.small} onClick={() => window.confirm(t.admin.content.restore + "?") && onRestore(r.id)}>{t.admin.content.restore}</button>}
          </li>
        ))}
      </ul>
    </details>
  );
}
