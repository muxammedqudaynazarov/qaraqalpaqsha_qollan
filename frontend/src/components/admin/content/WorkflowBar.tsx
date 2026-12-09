"use client";

import { useState } from "react";
import type { ContentItem, Staff } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { btn, StatusBadge, textareaClass } from "../ui";

const c = t.admin.content;
export type WorkflowAction = "submit" | "approve" | "reject" | "unpublish";

/** Holat va unga mos amallar (spec 5.3): draft → in_review → published. */
export function WorkflowBar({ item, user, busy, publicUrl, onAction, onDelete }: {
  item: ContentItem; user: Staff; busy: boolean; publicUrl: string | null;
  onAction: (action: WorkflowAction, note?: string) => void; onDelete: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const reviewer = user.role === "admin" || user.role === "editor";
  const approver = user.role === "admin";
  const own = item.author?.id === user.id;
  const canDelete = approver || (reviewer && item.status !== "published") || (own && item.status === "draft");

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">{c.status}:</span>
        <StatusBadge status={item.status} />
        {item.status === "published" && publicUrl && <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="text-sm">{c.viewOnSite} ↗</a>}
        <span className="flex-1" />
        {item.status === "draft" && (own || reviewer) && (
          // Admin yuborsa — tekshiruvsiz darhol nashr (backend ham shunday).
          <button type="button" className={btn.primary} disabled={busy} onClick={() => onAction("submit")}>{approver ? c.publishNow : c.submit}</button>
        )}
        {item.status === "in_review" && approver && (
          <>
            <button type="button" className={btn.primary} disabled={busy} onClick={() => onAction("approve")}>{c.approve}</button>
            <button type="button" className={btn.secondary} disabled={busy} onClick={() => setRejecting(!rejecting)}>{c.reject}</button>
          </>
        )}
        {item.status === "published" && approver && <button type="button" className={btn.secondary} disabled={busy} onClick={() => onAction("unpublish")}>{c.unpublish}</button>}
        {canDelete && <button type="button" className={btn.danger} disabled={busy} onClick={() => window.confirm(t.admin.confirmDelete) && onDelete()}>{t.admin.delete}</button>}
      </div>
      {item.review_note && item.status === "draft" && (
        <p className="rounded-lg bg-[#f4efe2] px-3 py-2 text-sm text-[#5f4716]"><b>{c.reviewNote}:</b> {item.review_note}</p>
      )}
      {rejecting && (
        <div className="flex flex-col gap-2">
          <label htmlFor="review-note" className="text-sm font-semibold">{c.rejectNote}</label>
          <textarea id="review-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} />
          <button type="button" className={`${btn.secondary} w-fit`} disabled={busy || note.trim() === ""}
            onClick={() => { onAction("reject", note.trim()); setRejecting(false); setNote(""); }}>{c.reject}</button>
        </div>
      )}
    </div>
  );
}
