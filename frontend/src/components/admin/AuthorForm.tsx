"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { AdminApiError } from "@/lib/admin/client";
import type { AuthorItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { followSlug } from "@/lib/slug";
import { MediaPicker } from "./editor/MediaPicker";
import { Notice } from "./ui";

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
    <Stack component="form" onSubmit={submit} spacing={2.5} noValidate sx={{ maxWidth: 680 }}>
      {error && !error.errors && <Notice kind="error">{error.message}</Notice>}
      {saved && <Notice kind="success">{t.admin.saved}</Notice>}
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <AuthorAvatar name={values.name || "?"} url={avatarUrl} size={64} />
        <Button variant="outlined" onClick={() => setPicking(true)}>{a.avatar}</Button>
        {values.avatar_media_id && (
          <Button color="inherit" onClick={() => { setValues({ ...values, avatar_media_id: null }); setAvatarUrl(author?.avatar_media_id ? null : author?.avatar_url ?? null); }}>
            {t.admin.media.remove}
          </Button>
        )}
      </Stack>
      <TextField id="author-name" label={a.name} required value={values.name} error={!!error?.field("name")} helperText={error?.field("name")}
        onChange={(e) => {
          const name = e.target.value;
          setValues({ ...values, name, slug: author === null && withSlug ? followSlug(values.name, values.slug ?? "", name) : values.slug });
        }} />
      {withSlug && (
        <TextField id="author-slug" label={t.admin.fields.slug} value={values.slug ?? ""} onChange={(e) => setValues({ ...values, slug: e.target.value })}
          error={!!error?.field("slug")} helperText={error?.field("slug") ?? t.admin.fields.slugHint}
          slotProps={{ htmlInput: { style: { fontFamily: "var(--font-mono)" } } }} />
      )}
      <TextField id="author-bio" label={a.bio} multiline minRows={3} value={values.bio} onChange={(e) => setValues({ ...values, bio: e.target.value })}
        error={!!error?.field("bio")} helperText={error?.field("bio")} />
      {LINKS.map((key) => (
        <TextField key={key} id={`author-${key}`} label={a.links[key]} type="url" placeholder="https://" value={values.links[key] ?? ""}
          onChange={(e) => setValues({ ...values, links: { ...values.links, [key]: e.target.value } })}
          error={!!error?.field(`links.${key}`)} helperText={error?.field(`links.${key}`)} />
      ))}
      <Stack direction="row" spacing={1.5}>
        <Button type="submit" variant="contained">{t.admin.save}</Button>
        {onCancel && <Button variant="outlined" color="inherit" onClick={onCancel}>{t.admin.cancel}</Button>}
      </Stack>
      {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(m) => { setValues({ ...values, avatar_media_id: m.id }); setAvatarUrl(m.url); setPicking(false); }} />}
    </Stack>
  );
}
