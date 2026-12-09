"use client";

import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { AdminApiError } from "@/lib/admin/client";
import type { AuthorItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { followSlug } from "@/lib/slug";
import { MediaPicker } from "./editor/MediaPicker";
import { btn, inputClass, Labeled, Notice, textareaClass } from "./ui";

const a = t.admin.authorsPage;
const LINKS = ["website", "github", "telegram"] as const;

export type AuthorValues = { name: string; slug?: string; bio: string; avatar_media_id: number | null; links: Record<string, string> };

/** Muallif profili formasi (o'z profili va muharrir uchun umumiy). */
export function AuthorForm({ author, withSlug, onSubmit, onCancel }: {
  author: AuthorItem | null; withSlug: boolean; onSubmit: (values: AuthorValues) => Promise<void>; onCancel?: () => void;
}) {
  const [values, setValues] = useState<AuthorValues>({
    name: author?.name ?? "",
    slug: author?.slug ?? "",
    bio: author?.bio ?? "",
    avatar_media_id: author?.avatar_media_id ?? null,
    links: { ...(author?.links ?? {}) },
  });
  const [avatarUrl, setAvatarUrl] = useState(author?.avatar_url ?? null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<AdminApiError | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    try {
      const payload = { ...values, links: Object.fromEntries(Object.entries(values.links).filter(([, v]) => v.trim() !== "")) };
      if (!withSlug) delete payload.slug;
      else if (!payload.slug) delete payload.slug;
      await onSubmit(payload);
      setSaved(true);
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    }
  }

  return (
    <form onSubmit={submit} className="flex max-w-2xl flex-col gap-4" noValidate>
      {error && !error.errors && <Notice kind="error">{error.message}</Notice>}
      {saved && <Notice kind="success">{t.admin.saved}</Notice>}
      <div className="flex items-center gap-4">
        <AuthorAvatar name={values.name || "?"} url={avatarUrl} size={64} />
        <button type="button" className={btn.secondary} onClick={() => setPicking(true)}>{a.avatar}</button>
        {values.avatar_media_id && <button type="button" className={btn.small} onClick={() => { setValues({ ...values, avatar_media_id: null }); setAvatarUrl(author?.avatar_media_id ? null : author?.avatar_url ?? null); }}>{t.admin.media.remove}</button>}
      </div>
      <Labeled label={`${a.name} *`} htmlFor="author-name" error={error?.field("name")}>
        <input id="author-name" value={values.name} className={inputClass} onChange={(e) => {
          const name = e.target.value;
          setValues({ ...values, name, slug: author === null && withSlug ? followSlug(values.name, values.slug ?? "", name) : values.slug });
        }} />
      </Labeled>
      {withSlug && (
        <Labeled label={t.admin.fields.slug} htmlFor="author-slug" error={error?.field("slug")} hint={t.admin.fields.slugHint}>
          <input id="author-slug" value={values.slug ?? ""} onChange={(e) => setValues({ ...values, slug: e.target.value })} className={`${inputClass} max-w-md font-mono text-sm`} />
        </Labeled>
      )}
      <Labeled label={a.bio} htmlFor="author-bio" error={error?.field("bio")}>
        <textarea id="author-bio" rows={3} value={values.bio} onChange={(e) => setValues({ ...values, bio: e.target.value })} className={textareaClass} />
      </Labeled>
      {LINKS.map((key) => (
        <Labeled key={key} label={a.links[key]} htmlFor={`author-${key}`} error={error?.field(`links.${key}`)}>
          <input id={`author-${key}`} type="url" placeholder="https://" value={values.links[key] ?? ""} onChange={(e) => setValues({ ...values, links: { ...values.links, [key]: e.target.value } })} className={inputClass} />
        </Labeled>
      ))}
      <div className="flex gap-3">
        <button type="submit" className={btn.primary}>{t.admin.save}</button>
        {onCancel && <button type="button" className={btn.secondary} onClick={onCancel}>{t.admin.cancel}</button>}
      </div>
      {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(m) => { setValues({ ...values, avatar_media_id: m.id }); setAvatarUrl(m.url); setPicking(false); }} />}
    </form>
  );
}
