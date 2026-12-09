"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { btn, formatDate, Labeled, Notice, textareaClass } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import type { EditSuggestion, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { FieldDiff } from "./DiffView";
import { SuggestionStatus } from "./SuggestionStatus";

const s = t.admin.suggestions;
const HTML_FIELDS = new Set(["body_html", "solution_html"]);

/** Bitta taklif: farq, izohlar, muharrir uchun qabul/rad tugmalari, muallif uchun qaytarib olish. */
export function SuggestionReview({ id }: { id: number }) {
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [reviewNote, setReviewNote] = useState("");
  const key = ["suggestion", id];
  const suggestion = useQuery({ queryKey: key, queryFn: () => client.get<One<EditSuggestion>>(`/suggestions/${id}`).then((r) => r.data) });
  const refresh = async (data?: EditSuggestion) => {
    if (data) queryClient.setQueryData(key, data);
    await queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const decide = useMutation({
    mutationFn: (action: "accept" | "reject") =>
      client.post<One<EditSuggestion>>(`/suggestions/${id}/${action}`, { review_note: reviewNote.trim() || null }).then((r) => r.data),
    onSuccess: refresh,
  });
  const withdraw = useMutation({
    mutationFn: () => client.del(`/suggestions/${id}`),
    onSuccess: async () => { await refresh(); router.push(paths.adminSuggestions()); },
  });

  if (suggestion.isPending) return <p className="text-muted">{t.admin.loading}</p>;
  if (!suggestion.data) return <Notice kind="error">{t.auth.generic}</Notice>;
  const x = suggestion.data;
  const typeLabel = isContentType(x.type) ? CONTENT_TYPES[x.type].label : x.type;
  const canDecide = isReviewer(me.data) && x.status === "pending" && x.target !== null;
  const isMine = me.data?.id === x.user?.id && x.status === "pending";
  const error = [decide.error, withdraw.error].find((e) => e instanceof AdminApiError) as AdminApiError | undefined;

  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <div>
        <Link href={paths.adminSuggestions()} className="text-sm">{s.back}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold">{x.target?.title ?? s.deleted}</h1>
          <SuggestionStatus status={x.status} />
        </div>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
          <span>{typeLabel}</span>
          <span>{x.user?.name ?? "—"}</span>
          <span>{formatDate(x.created_at)}</span>
          {x.target?.path && <a href={x.target.path} target="_blank" rel="noreferrer">{s.openOnSite}</a>}
        </p>
      </div>

      {x.note && (
        <blockquote className="rounded-lg border-l-4 border-accent bg-surface px-4 py-3">
          <p className="text-xs font-semibold text-subtle">{s.noteFrom}</p>
          <p className="mt-1">{x.note}</p>
        </blockquote>
      )}
      {x.stale && x.status === "pending" && <Notice kind="info">{s.stale}</Notice>}
      {error && <Notice kind="error">{error.field("id") ?? error.message}</Notice>}

      {x.fields.map((field) => (
        <FieldDiff key={field} label={t.admin.fields[field as keyof typeof t.admin.fields] as string ?? field}
          before={x.base?.[field] ?? null} after={x.proposed?.[field] ?? null} html={HTML_FIELDS.has(field)} />
      ))}

      {x.status !== "pending" && (
        <div className="rounded-lg border border-line p-4 text-sm">
          {x.reviewer && <p className="text-muted">{s.reviewedBy(x.reviewer.name)} — {formatDate(x.reviewed_at)}</p>}
          {x.review_note && <p className="mt-1"><span className="font-semibold">{s.reviewNoteShown}:</span> {x.review_note}</p>}
        </div>
      )}

      {canDecide && (
        <div className="flex flex-col gap-3 rounded-xl border border-line p-5">
          <Labeled label={s.reviewNote} htmlFor="review-note">
            <textarea id="review-note" rows={2} maxLength={1000} value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} className={textareaClass} />
          </Labeled>
          <div className="flex gap-3">
            <button type="button" className={btn.primary} disabled={decide.isPending} onClick={() => decide.mutate("accept")}>{s.accept}</button>
            <button type="button" className={btn.secondary} disabled={decide.isPending} onClick={() => decide.mutate("reject")}>{s.reject}</button>
          </div>
        </div>
      )}
      {isMine && !canDecide && (
        <div>
          <button type="button" className={btn.secondary} disabled={withdraw.isPending}
            onClick={() => window.confirm(s.confirmWithdraw) && withdraw.mutate()}>{s.withdraw}</button>
        </div>
      )}
    </section>
  );
}
