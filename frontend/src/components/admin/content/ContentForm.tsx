"use client";

import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { publicPath } from "@/lib/admin/contentLinks";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import { addHeadingIds } from "@/lib/admin/editor/html";
import { followSlug } from "@/lib/slug";
import { isApprover, isReviewer, useMe } from "@/lib/admin/hooks";
import { paths } from "@/lib/paths";
import { useStructure } from "@/lib/admin/queries";
import type { AuthorChip, ContentItem, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { Labeled, Notice } from "../ui";
import { AuthorPicker, toAuthorPayload } from "./AuthorPicker";
import { FieldInput } from "./FieldInput";
import { RevisionsPanel } from "./RevisionsPanel";
import { WorkflowBar, type WorkflowAction } from "./WorkflowBar";

type State = { title: string; slug: string; fields: Record<string, unknown>; authors: AuthorChip[] };

const fromItem = (item: ContentItem | null): State => ({
  title: item?.title ?? "",
  slug: item?.slug ?? "",
  fields: { ...(item?.fields ?? {}) },
  authors: item?.authors ?? [],
});

/** Kontentni yaratish/tahrirlash formasi (barcha turlar uchun). */
export function ContentForm({ type, item }: { type: ContentTypeKey; item: ContentItem | null }) {
  const spec = CONTENT_TYPES[type];
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const queryClient = useQueryClient();
  const courses = useStructure("courses");
  const languages = useStructure("languages");

  const [current, setCurrent] = useState<ContentItem | null>(item);
  const [state, setState] = useState<State>(() => fromItem(item));
  const [version, setVersion] = useState(0); // muharrirni qayta yaratish (versiya tiklanganda)
  const [error, setError] = useState<AdminApiError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const user = me.data;
  if (!user) return null;
  const reviewer = isReviewer(user);
  const approver = isApprover(user);
  // Backend ContentPolicy::update bilan bir xil: nashr qilinganni faqat admin o'zgartiradi.
  const canEdit = !current || approver || (reviewer && current.status !== "published") || (current.author?.id === user.id && current.status === "draft");
  // Volontyor avtor belgilamaydi — o'zi avtomatik avtor.
  const showAuthors = spec.hasAuthors && reviewer;

  const setField = (name: string) => (value: unknown) => setState((s) => ({ ...s, fields: { ...s.fields, [name]: value } }));

  function accept(next: ContentItem, message: string) {
    setCurrent(next);
    setState(fromItem(next));
    setNotice(message);
    queryClient.invalidateQueries({ queryKey: ["content", type] });
    queryClient.invalidateQueries({ queryKey: ["revisions", type, next.id] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await work();
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    } finally {
      setBusy(false);
    }
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    return run(async () => {
      const payload: Record<string, unknown> = { title: state.title };
      if (state.slug.trim()) payload.slug = state.slug.trim();
      for (const field of spec.fields) {
        const value = state.fields[field.name];
        payload[field.name] = field.kind === "rich" && typeof value === "string" ? addHeadingIds(value) : value ?? null;
      }
      if (showAuthors && (current || state.authors.length)) payload.authors = toAuthorPayload(state.authors);

      if (current) {
        const res = await client.put<One<ContentItem>>(`/content/${type}/${current.id}`, payload);
        accept(res.data, t.admin.saved);
      } else {
        const res = await client.post<One<ContentItem>>(`/content/${type}`, payload);
        queryClient.invalidateQueries({ queryKey: ["content", type] });
        router.replace(`/dashboard/content/${type}/${res.data.id}`);
      }
    });
  };

  const act = (action: WorkflowAction, note?: string) => run(async () => {
    const res = await client.post<One<ContentItem>>(`/content/${type}/${current!.id}/${action}`, note ? { review_note: note } : undefined);
    accept(res.data, t.admin.saved);
  });

  const remove = () => run(async () => {
    await client.del(`/content/${type}/${current!.id}`);
    queryClient.invalidateQueries({ queryKey: ["content", type] });
    router.replace(`/dashboard/content/${type}`);
  });

  const restore = (revisionId: number) => run(async () => {
    const res = await client.post<One<ContentItem>>(`/content/${type}/${current!.id}/revisions/${revisionId}/restore`);
    accept(res.data, t.admin.saved);
    setVersion((v) => v + 1);
  });

  return (
    <Stack component="form" onSubmit={save} noValidate spacing={2.5} sx={{ maxWidth: 1000 }}>
      {current && (
        <WorkflowBar item={current} user={user} busy={busy} onAction={act} onDelete={remove}
          publicUrl={publicPath(type, current, { courses: courses.data, languages: languages.data })} />
      )}
      {!canEdit && (current?.status === "published" && reviewer
        ? <Notice>{t.admin.content.publishedAdminOnly}{" "}<a href={paths.suggest(type, current.id)}>{t.suggestEdit.link}</a></Notice>
        : <Notice>{t.admin.content.readOnly}</Notice>)}
      {error && <Notice kind="error">{error.message}</Notice>}
      {notice && <Notice kind="success">{notice}</Notice>}

      <Card>
        <CardContent>
          <Stack spacing={2.5}>
            <TextField id="field-title" label={`${t.admin.fields.title} *`} disabled={!canEdit} value={state.title}
              error={!!error?.field("title")} helperText={error?.field("title")}
              slotProps={{ htmlInput: { required: true, style: { fontSize: 18, fontWeight: 600 } } }}
              onChange={(e) => {
                const title = e.target.value;
                // Yangi materialda slug sarlavhadan avtomatik (qo'lda o'zgartirilmaguncha); mavjudida slug o'zgarmaydi.
                setState((s) => ({ ...s, title, slug: current ? s.slug : followSlug(s.title, s.slug, title) }));
              }} />
            <TextField id="field-slug" label={t.admin.fields.slug} disabled={!canEdit || (!!current && !reviewer)} value={state.slug}
              onChange={(e) => setState({ ...state, slug: e.target.value })} error={!!error?.field("slug")} helperText={error?.field("slug") ?? t.admin.fields.slugHint}
              slotProps={{ htmlInput: { style: { fontFamily: "var(--font-mono)", fontSize: 14 } } }} sx={{ maxWidth: 520 }} />
            {showAuthors && (
              <Labeled label={t.admin.fields.authors} error={error?.field("authors") ?? error?.field("authors.0.name")}>
                <AuthorPicker value={state.authors} onChange={(authors) => setState({ ...state, authors })} disabled={!canEdit} />
              </Labeled>
            )}
            {spec.fields.filter((field) => !field.hiddenWhen?.(state.fields)).map((field) => (
              <FieldInput key={`${field.name}-${version}`} spec={field} value={state.fields[field.name]} onChange={setField(field.name)}
                error={error?.field(field.name)} disabled={!canEdit} />
            ))}
          </Stack>
        </CardContent>
      </Card>

      {canEdit && (
        <Paper variant="outlined" sx={{ position: "sticky", bottom: 12, zIndex: 2, p: 1.5, display: "flex", gap: 1.5, boxShadow: "0 6px 24px rgba(15,27,45,0.08)" }}>
          <Button type="submit" variant="contained" disabled={busy}>{t.admin.save}</Button>
          <Button color="inherit" onClick={() => router.push(`/dashboard/content/${type}`)}>{t.admin.cancel}</Button>
        </Paper>
      )}

      {current && <RevisionsPanel type={type} id={current.id} canRestore={approver} onRestore={restore} />}
    </Stack>
  );
}
