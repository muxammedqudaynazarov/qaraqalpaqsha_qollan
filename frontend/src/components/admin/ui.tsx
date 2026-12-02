"use client";

import { t } from "@/lib/i18n/kaa";
import type { ContentStatus, Meta } from "@/lib/admin/types";

export const btn = {
  primary: "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50",
  secondary: "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:border-accent disabled:opacity-50",
  danger: "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#e3c4c0] bg-white px-4 text-sm font-medium text-[#8a3a33] hover:bg-[#f9eeec] disabled:opacity-50",
  small: "inline-flex h-8 items-center rounded-md border border-line bg-white px-2.5 text-[0.8125rem] hover:border-accent disabled:opacity-40",
};

export const inputClass = "h-10 w-full rounded-lg border border-line bg-white px-3 text-[0.9375rem] outline-none focus:border-accent";
export const textareaClass = "w-full rounded-lg border border-line bg-white px-3 py-2 text-[0.9375rem] outline-none focus:border-accent";

export function Labeled({ label, htmlFor, error, hint, children }: { label: string; htmlFor?: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold">{label}</label>
      {children}
      {error ? <p className="text-sm text-[#9b3d35]">{error}</p> : hint ? <p className="text-xs text-subtle">{hint}</p> : null}
    </div>
  );
}

const STATUS_STYLE: Record<ContentStatus, string> = {
  draft: "bg-[#eef1f4] text-[#475569]",
  in_review: "bg-[#f4efe2] text-[#7a5b1c]",
  published: "bg-accent-soft text-accent-dark",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>{t.admin.status[status]}</span>;
}

export function Pager({ meta, onPage }: { meta: Meta | undefined; onPage: (page: number) => void }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="mt-4 flex items-center gap-3 text-sm">
      <button type="button" className={btn.small} disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>{t.admin.content.prev}</button>
      <span className="text-muted">{meta.current_page} / {meta.last_page}</span>
      <button type="button" className={btn.small} disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>{t.admin.content.next}</button>
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0f172a]/40 p-4 sm:p-10"
      onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" className={btn.small} onClick={onClose}>{t.admin.media.close}</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "success"; children: React.ReactNode }) {
  const style = kind === "error" ? "bg-[#f6e9e7] text-[#7d2f28]" : kind === "success" ? "bg-accent-soft text-accent-dark" : "bg-surface text-muted";
  return <p role={kind === "error" ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${style}`}>{children}</p>;
}

export const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString("uz-UZ", { dateStyle: "short", timeStyle: "short" }) : "—");
