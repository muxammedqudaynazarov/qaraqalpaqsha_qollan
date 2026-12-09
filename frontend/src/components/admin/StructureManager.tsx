"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { labelOf, useStructure, type StructureRow } from "@/lib/admin/queries";
import { t } from "@/lib/i18n/kaa";
import { followSlug } from "@/lib/slug";
import { useAdmin } from "./AdminProviders";
import { MediaField } from "./content/FieldInput";
import { btn, inputClass, Labeled, Notice, textareaClass } from "./ui";

export type StructureKind = "languages" | "courses" | "reference-groups" | "sql-datasets";
type Kind = "text" | "textarea" | "code" | "number" | "bool" | "language" | "level" | "media";
/** `preview` — rasm maydoni uchun backend qaytaradigan manzil maydoni (masalan cover_url). */
type Spec = { name: string; kind: Kind; required?: boolean; preview?: string };

/** Backend StructureController qoidalari bilan bir xil maydonlar. */
export const STRUCTURE_FIELDS: Record<StructureKind, Spec[]> = {
  languages: [
    { name: "name", kind: "text", required: true }, { name: "slug", kind: "text", required: true },
    { name: "category_label", kind: "text" }, { name: "short_description", kind: "textarea" },
    { name: "sample_snippet", kind: "code" }, { name: "sort_order", kind: "number" }, { name: "is_published", kind: "bool" },
  ],
  courses: [
    { name: "language_id", kind: "language", required: true }, { name: "title", kind: "text", required: true },
    { name: "slug", kind: "text" }, { name: "description", kind: "textarea" }, { name: "level", kind: "level" },
    { name: "cover_media_id", kind: "media", preview: "cover_url" },
    { name: "sort_order", kind: "number" }, { name: "is_published", kind: "bool" },
  ],
  "reference-groups": [
    { name: "language_id", kind: "language", required: true }, { name: "title", kind: "text", required: true },
    { name: "slug", kind: "text" }, { name: "sort_order", kind: "number" },
  ],
  "sql-datasets": [
    { name: "title", kind: "text", required: true }, { name: "slug", kind: "text" }, { name: "description", kind: "textarea" },
    { name: "setup_sql", kind: "code", required: true }, { name: "is_active", kind: "bool" },
  ],
};

const s = t.admin.structure;
type Values = Record<string, unknown>;

/** Yangi yozuvda slug nom/sarlavhadan avtomatik to'ldiriladi (qo'lda o'zgartirilmaguncha). */
function withSlug(editing: { id: number | null; values: Values }, field: string, value: unknown) {
  const values = { ...editing.values, [field]: value };
  if (editing.id === null && (field === "name" || field === "title") && typeof value === "string") {
    values.slug = followSlug(String(editing.values[field] ?? ""), String(editing.values.slug ?? ""), value);
  }
  return { ...editing, values };
}

/** Tuzilma jadvali: ro'yxat, qo'shish, tahrirlash, o'chirish (yozish — muharrir/admin). */
export function StructureManager({ kind }: { kind: StructureKind }) {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const rows = useStructure(kind);
  const languages = useStructure("languages");
  const [editing, setEditing] = useState<{ id: number | null; values: Values } | null>(null);
  const [error, setError] = useState<AdminApiError | null>(null);
  const canWrite = isReviewer(me.data);
  const fields = STRUCTURE_FIELDS[kind];

  const languageName = (id: unknown) => languages.data?.find((l) => l.id === id)?.name;

  async function run(work: () => Promise<unknown>) {
    setError(null);
    try {
      await work();
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ["structure"] });
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    }
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const { id, values } = editing!;
    const payload = Object.fromEntries(fields.map((f) => [f.name, values[f.name] === "" ? null : values[f.name] ?? (f.kind === "bool" ? false : null)]));
    return run(() => (id ? client.put(`/${kind}/${id}`, payload) : client.post(`/${kind}`, payload)));
  };

  const edit = (row: StructureRow | null) => {
    setError(null);
    setEditing({ id: row?.id ?? null, values: row ? { ...row } : { is_published: true, is_active: true } });
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{s.titles[kind]}</h1>
        {canWrite && !editing && <button type="button" className={btn.primary} onClick={() => edit(null)}>{t.admin.create}</button>}
      </div>
      {error && !editing && <div className="mt-4"><Notice kind="error">{error.message}</Notice></div>}

      {editing && (
        <form key={editing.id ?? "new"} onSubmit={save} className="mt-5 flex max-w-2xl flex-col gap-4 rounded-xl border border-line p-5">
          {error && <Notice kind="error">{error.message}</Notice>}
          {fields.map((f) => (
            <StructureInput key={f.name} spec={f} value={editing.values[f.name]} preview={f.preview ? editing.values[f.preview] : null} error={error?.field(f.name)} languages={languages.data ?? []}
              onChange={(v) => setEditing(withSlug(editing, f.name, v))} />
          ))}
          <div className="flex gap-3">
            <button type="submit" className={btn.primary}>{t.admin.save}</button>
            <button type="button" className={btn.secondary} onClick={() => setEditing(null)}>{t.admin.cancel}</button>
          </div>
        </form>
      )}

      <table className="mt-6 w-full text-sm">
        <thead><tr className="text-left text-subtle"><th className="py-2 pr-3">{s.fields.title}</th><th className="pr-3">{s.fields.slug}</th><th className="pr-3">{s.fields.language_id}</th><th>{t.admin.actions}</th></tr></thead>
        <tbody>
          {rows.data?.map((row) => (
            <tr key={row.id} className="border-t border-line">
              <td className="py-2.5 pr-3 font-medium">{labelOf(row)}{row.is_published === false || row.is_active === false ? <span className="ml-2 text-xs text-subtle">({t.admin.no})</span> : null}</td>
              <td className="pr-3 font-mono text-xs">{row.slug}</td>
              <td className="pr-3 text-muted">{languageName(row.language_id) ?? "—"}</td>
              <td className="flex gap-2 py-2">
                {canWrite && <button type="button" className={btn.small} onClick={() => edit(row)}>{t.admin.edit}</button>}
                {canWrite && <button type="button" className={btn.small} onClick={() => window.confirm(t.admin.confirmDelete) && run(() => client.del(`/${kind}/${row.id}`))}>{t.admin.delete}</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function StructureInput({ spec, value, preview, onChange, error, languages }: { spec: Spec; value: unknown; preview?: unknown; onChange: (v: unknown) => void; error?: string; languages: StructureRow[] }) {
  const id = `structure-${spec.name}`;
  const label = `${s.fields[spec.name] ?? spec.name}${spec.required ? " *" : ""}`;
  const str = value === null || value === undefined ? "" : String(value);

  if (spec.kind === "media") {
    return <MediaField label={label} value={value} previewUrl={typeof preview === "string" ? preview : null} onChange={onChange} error={error} />;
  }
  if (spec.kind === "bool") {
    return <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
  }

  let control: React.ReactNode;
  switch (spec.kind) {
    case "textarea":
    case "code":
      control = <textarea id={id} rows={spec.kind === "code" ? 8 : 3} value={str} onChange={(e) => onChange(e.target.value)} className={`${textareaClass} ${spec.kind === "code" ? "font-mono text-sm" : ""}`} />;
      break;
    case "number":
      control = <input id={id} type="number" value={str} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className={`${inputClass} max-w-40`} />;
      break;
    case "language":
      control = (
        <select id={id} value={str} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} className={`${inputClass} max-w-xs`}>
          <option value="">{t.admin.fields.choose}</option>
          {languages.map((l) => <option key={l.id} value={l.id}>{labelOf(l)}</option>)}
        </select>
      );
      break;
    case "level":
      control = (
        <select id={id} value={str} onChange={(e) => onChange(e.target.value || null)} className={`${inputClass} max-w-xs`}>
          <option value="">—</option>
          {Object.entries(s.levels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      );
      break;
    default:
      control = <input id={id} value={str} onChange={(e) => onChange(e.target.value)} className={inputClass} />;
  }

  return <Labeled label={label} htmlFor={id} error={error}>{control}</Labeled>;
}
