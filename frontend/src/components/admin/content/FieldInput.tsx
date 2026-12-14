"use client";

import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import { KeywordsInput } from "./KeywordsInput";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { FieldSpec } from "@/lib/admin/contentTypes";
import { BROWSERS, withPlus } from "@/lib/browsers";
import { labelOf, query, useStructure } from "@/lib/admin/queries";
import type { ContentItem, One, Page } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { MediaPicker } from "../editor/MediaPicker";
import { RichEditor } from "../editor/RichEditor";
import { btn, inputClass, Labeled } from "../ui";

const f = t.admin.fields;
const toId = (v: string) => (v === "" ? null : Number(v));
const NATIVE = { select: { native: true }, inputLabel: { shrink: true } } as const;

/** Kontent maydoni turiga qarab mos kiritish elementi. */
export function FieldInput({ spec, value, onChange, error, disabled }: {
  spec: FieldSpec; value: unknown; onChange: (v: unknown) => void; error?: string; disabled?: boolean;
}) {
  const id = `field-${spec.name}`;
  const label = spec.required ? `${spec.label} *` : spec.label;

  switch (spec.kind) {
    case "rich":
      return <Labeled label={label} htmlFor={id} error={error}><RichEditor id={id} value={(value as string) ?? ""} onChange={onChange} editable={!disabled} /></Labeled>;
    case "textarea":
    case "code":
      return (
        <TextField id={id} label={label} multiline minRows={spec.kind === "code" ? 4 : 3} disabled={disabled} value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)} error={!!error} helperText={error}
          slotProps={spec.kind === "code" ? { htmlInput: { style: { fontFamily: "var(--font-mono)", fontSize: 14 } } } : undefined} />
      );
    case "number":
      return (
        <TextField id={id} label={label} type="number" disabled={disabled} value={value === null || value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} error={!!error} helperText={error} sx={{ maxWidth: 200 }} />
      );
    case "keywords":
      return (
        <KeywordsInput id={id} label={label} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange}
          error={error} hint={spec.hint} disabled={disabled} />
      );
    case "difficulty":
      return (
        <TextField id={id} select label={label} disabled={disabled} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)}
          error={!!error} helperText={error} slotProps={NATIVE} sx={{ maxWidth: 280 }}>
          <option value="">{f.choose}</option>
          {Object.entries(t.difficulty).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </TextField>
      );
    case "select":
      return <StructureSelect id={id} spec={spec} label={label} value={value} onChange={onChange} error={error} disabled={disabled} />;
    case "multiselect":
      return <StructureChecks spec={spec} label={label} value={value} onChange={onChange} error={error} disabled={disabled} />;
    case "media":
      return <MediaField label={label} value={value} onChange={onChange} error={error} disabled={disabled} />;
    case "browsers":
      return <BrowserSupport label={label} value={value} onChange={onChange} disabled={disabled} />;
    case "reference-parent":
      return <ReferenceParentPicker id={id} label={label} hint={spec.hint} value={value} onChange={onChange} error={error} disabled={disabled} />;
    default:
      return <TextField id={id} label={label} disabled={disabled} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} error={!!error} helperText={error} />;
  }
}

function StructureSelect({ id, spec, label, value, onChange, error, disabled }: { id: string; spec: FieldSpec; label: string; value: unknown; onChange: (v: unknown) => void; error?: string; disabled?: boolean }) {
  const rows = useStructure(spec.source!);
  const languages = useStructure("languages");
  const languageName = (row: { language_id?: number }) => languages.data?.find((l) => l.id === row.language_id)?.name;

  return (
    <TextField id={id} select label={label} disabled={disabled} value={value === null || value === undefined ? "" : String(value)}
      onChange={(e) => onChange(toId(e.target.value))} error={!!error} helperText={error} slotProps={NATIVE} sx={{ maxWidth: 480 }}>
      <option value="">{f.choose}</option>
      {rows.data?.map((row) => (
        <option key={row.id} value={row.id}>{labelOf(row)}{spec.source !== "languages" && languageName(row) ? ` (${languageName(row)})` : ""}</option>
      ))}
    </TextField>
  );
}

function StructureChecks({ spec, label, value, onChange, error, disabled }: { spec: FieldSpec; label: string; value: unknown; onChange: (v: unknown) => void; error?: string; disabled?: boolean }) {
  const rows = useStructure(spec.source!);
  const selected = new Set((value as number[] | undefined) ?? []);
  const toggle = (id: number) => onChange(selected.has(id) ? [...selected].filter((x) => x !== id) : [...selected, id]);

  return (
    <Labeled label={label} error={error}>
      <div className="flex flex-wrap gap-x-2">
        {rows.data?.map((row) => (
          <FormControlLabel key={row.id} label={labelOf(row)} sx={{ mr: 1 }}
            control={<Checkbox size="small" disabled={disabled} checked={selected.has(row.id)} onChange={() => toggle(row.id)} />} />
        ))}
      </div>
    </Labeled>
  );
}

/** Rasm tanlash maydoni; `previewUrl` — avval tanlangan rasmning manzili (tahrirlashda ko'rsatish uchun). */
export function MediaField({ label, value, onChange, error, disabled, previewUrl = null }: { label: string; value: unknown; onChange: (v: unknown) => void; error?: string; disabled?: boolean; previewUrl?: string | null }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(value ? previewUrl : null);

  return (
    <Labeled label={label} error={error}>
      <div className="flex items-center gap-3">
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- admin oldindan ko'rish
          <img src={preview} alt="" className="h-16 w-28 rounded-md border border-line object-cover" />
        )}
        {value && !preview ? <span className="text-sm text-muted">#{String(value)}</span> : null}
        {!disabled && <button type="button" className={btn.secondary} onClick={() => setOpen(true)}>{t.admin.media.choose}</button>}
        {!disabled && value ? <button type="button" className={btn.small} onClick={() => { onChange(null); setPreview(null); }}>{t.admin.media.remove}</button> : null}
      </div>
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { onChange(m.id); setPreview(m.url); setOpen(false); }} />}
    </Labeled>
  );
}

/** Har bir brauzer: holat (Bar / Bólekan / Joq) va "Bar" bo'lsa versiya ("1.0+"). */
function BrowserSupport({ label, value, onChange, disabled }: { label: string; value: unknown; onChange: (v: unknown) => void; disabled?: boolean }) {
  const current = (value as Record<string, string> | null) ?? {};
  const statusOf = (v: string | undefined) => (!v ? "" : v === "partial" || v === "none" ? v : "yes");
  const set = (browser: string, next: string | null) => {
    const updated = { ...current };
    if (next) updated[browser] = next;
    else delete updated[browser];
    onChange(Object.keys(updated).length ? updated : null);
  };

  return (
    <Labeled label={label} hint={f.browserHint}>
      <div className="grid gap-2 sm:grid-cols-2">
        {BROWSERS.map((b) => {
          const v = current[b.key];
          const status = statusOf(v);
          return (
            <div key={b.key} className="flex items-center gap-2 text-sm">
              <span className="w-20 font-medium">{b.name}</span>
              <select aria-label={b.name} disabled={disabled} value={status} className="h-9 rounded-md border border-line bg-white px-2"
                onChange={(e) => set(b.key, e.target.value === "yes" ? "full" : e.target.value || null)}>
                <option value="">—</option>
                <option value="yes">{f.support.full}</option>
                <option value="partial">{f.support.partial}</option>
                <option value="none">{f.support.none}</option>
              </select>
              {status === "yes" && (
                <input aria-label={`${b.name}: ${f.version}`} disabled={disabled} placeholder="1.0+" value={v === "full" ? "" : v}
                  onChange={(e) => set(b.key, e.target.value.trim() || "full")}
                  // "10.50" → "10.50+" (backend ham shunday saqlaydi).
                  onBlur={() => { if (v && v !== "full" && withPlus(v) !== v) set(b.key, withPlus(v)); }}
                  className="h-9 w-24 rounded-md border border-line bg-white px-2 font-mono" />
              )}
            </div>
          );
        })}
      </div>
    </Labeled>
  );
}

/** Ota teg tanlash (faqat yuqori darajadagi yozuvlar): qidirib tanlanadi, bo'sh — oddiy teg. */
function ReferenceParentPicker({ id, label, hint, value, onChange, error, disabled }: {
  id: string; label: string; hint?: string; value: unknown; onChange: (v: unknown) => void; error?: string; disabled?: boolean;
}) {
  const { client } = useAdmin();
  const [q, setQ] = useState("");
  const selectedId = typeof value === "number" ? value : null;
  const selected = useQuery({
    queryKey: ["content", "reference-entries", "item", String(selectedId)],
    queryFn: () => client.get<One<ContentItem>>(`/content/reference-entries/${selectedId}`).then((r) => r.data),
    enabled: selectedId !== null,
  });
  const found = useQuery({
    queryKey: ["content", "reference-entries", "parents", q],
    queryFn: () => client.get<Page<ContentItem>>(`/content/reference-entries${query({ top_level: 1, q, per_page: 10 })}`),
    enabled: q.trim() !== "",
  });

  return (
    <Labeled label={label} htmlFor={id} error={error} hint={hint}>
      {selectedId !== null && (
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-md bg-accent-soft px-2 py-1 font-mono text-accent-dark">{selected.data?.title ?? `#${selectedId}`}</span>
          {!disabled && <button type="button" className={btn.small} onClick={() => onChange(null)}>{t.admin.media.remove}</button>}
        </div>
      )}
      {!disabled && (
        <div>
          <input id={id} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.admin.search} className={`${inputClass} max-w-md`} />
          {q.trim() !== "" && (
            <ul className="mt-1 max-h-56 max-w-md overflow-y-auto rounded-lg border border-line">
              {found.data?.data.map((entry) => (
                <li key={entry.id}>
                  <button type="button" className="w-full px-3 py-2 text-left font-mono text-sm hover:bg-surface"
                    onClick={() => { onChange(entry.id); setQ(""); }}>
                    {entry.title}
                  </button>
                </li>
              ))}
              {found.data?.data.length === 0 && <li className="px-3 py-2 text-sm text-muted">{t.admin.empty}</li>}
            </ul>
          )}
        </div>
      )}
    </Labeled>
  );
}
