"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { FieldInput } from "@/components/admin/content/FieldInput";
import { btn, inputClass, Labeled, Notice, textareaClass } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { CONTENT_TYPES, isContentType, type FieldSpec } from "@/lib/admin/contentTypes";
import type { EditSuggestion, One, SuggestionTarget } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

const g = t.admin.suggest;

/** Material matnini tahrirlab, o'zgartirish taklifini yuborish. Faqat foydalanuvchi o'zgartirgan maydonlar jo'natiladi. */
export function SuggestForm({ type, id }: { type: string; id: number }) {
  const { client } = useAdmin();
  const target = useQuery({
    queryKey: ["suggestion-target", type, id],
    queryFn: () => client.get<One<SuggestionTarget>>(`/suggestions/target/${type}/${id}`).then((r) => r.data),
  });
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [note, setNote] = useState("");
  const send = useMutation({
    mutationFn: (fields: Record<string, unknown>) =>
      client.post<One<EditSuggestion>>("/suggestions", { type, id, fields, note: note.trim() || null }).then((r) => r.data),
  });

  if (target.isPending) return <p className="text-muted">{t.admin.loading}</p>;
  if (target.isError || !target.data) return <Notice kind="error">{g.notAvailable}</Notice>;
  const data = target.data;

  if (send.isSuccess) {
    return (
      <section className="max-w-2xl">
        <Notice kind="success">{g.sent}</Notice>
        <p className="mt-3 text-muted">{g.sentLead}</p>
        <div className="mt-5 flex gap-3">
          <Link href={paths.adminSuggestion(send.data.id)} className={btn.primary}>{g.mySuggestions}</Link>
          {send.data.target?.path && <Link href={send.data.target.path} className={btn.secondary}>{t.admin.suggestions.openOnSite}</Link>}
        </div>
      </section>
    );
  }

  const error = send.error instanceof AdminApiError ? send.error : null;
  const changed = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== (data.fields[k] ?? null) && !(v === "" && data.fields[k] == null)));
  const valueOf = (name: string) => (name in values ? values[name] : data.fields[name]);
  const specs = isContentType(type) ? (CONTENT_TYPES[type].fields as FieldSpec[]) : [];

  return (
    <form
      className="flex max-w-4xl flex-col gap-5"
      onSubmit={(e) => { e.preventDefault(); send.mutate(changed); }}
    >
      <div>
        <h1 className="text-2xl font-extrabold">{g.title}</h1>
        <p className="mt-1 text-muted">{data.title}</p>
        <p className="mt-3 max-w-2xl text-sm text-muted">{g.lead}</p>
      </div>
      {error && <Notice kind="error">{error.field("fields") ?? error.field("id") ?? error.message}</Notice>}
      {data.editable.map((name) => {
        if (name === "title") {
          return (
            <Labeled key={name} label={t.admin.fields.title} htmlFor="suggest-title" error={error?.field("fields.title")}>
              <input id="suggest-title" value={String(valueOf("title") ?? "")} onChange={(e) => setValues({ ...values, title: e.target.value })} className={inputClass} />
            </Labeled>
          );
        }
        const spec = specs.find((s) => s.name === name);
        return spec ? (
          <FieldInput key={name} spec={{ ...spec, required: false }} value={valueOf(name)} error={error?.field(`fields.${name}`)}
            onChange={(v) => setValues((prev) => ({ ...prev, [name]: v }))} />
        ) : null;
      })}
      <Labeled label={g.note} htmlFor="suggest-note" error={error?.field("note")}>
        <textarea id="suggest-note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} />
      </Labeled>
      <div>
        <button type="submit" className={btn.primary} disabled={send.isPending || Object.keys(changed).length === 0}>{g.submit}</button>
      </div>
    </form>
  );
}
