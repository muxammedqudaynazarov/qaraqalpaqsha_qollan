"use client";

import AddOutlined from "@mui/icons-material/AddOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { labelOf, useStructure, type StructureRow } from "@/lib/admin/queries";
import { t } from "@/lib/i18n/kaa";
import { followSlug } from "@/lib/slug";
import { useAdmin } from "./AdminProviders";
import { MediaField } from "./content/FieldInput";
import { KeywordsInput } from "./content/KeywordsInput";
import { Notice, PageHeader } from "./ui";

export type StructureKind = "languages" | "courses" | "reference-groups" | "sql-datasets";
type Kind = "text" | "textarea" | "code" | "number" | "bool" | "language" | "level" | "media" | "keywords";
/** `preview` — rasm maydoni uchun backend qaytaradigan manzil maydoni (masalan cover_url). */
type Spec = { name: string; kind: Kind; required?: boolean; preview?: string };

/** Backend StructureController qoidalari bilan bir xil maydonlar. */
export const STRUCTURE_FIELDS: Record<StructureKind, Spec[]> = {
  languages: [
    { name: "name", kind: "text", required: true }, { name: "slug", kind: "text", required: true },
    { name: "category_label", kind: "text" }, { name: "short_description", kind: "textarea" },
    { name: "sample_snippet", kind: "code" }, { name: "keywords", kind: "keywords" },
    { name: "sort_order", kind: "number" }, { name: "is_published", kind: "bool" },
  ],
  courses: [
    { name: "language_id", kind: "language", required: true }, { name: "title", kind: "text", required: true },
    { name: "slug", kind: "text" }, { name: "description", kind: "textarea" }, { name: "level", kind: "level" },
    { name: "cover_media_id", kind: "media", preview: "cover_url" },
    { name: "keywords", kind: "keywords" },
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
      <PageHeader title={s.titles[kind]}
        actions={canWrite && !editing && <Button variant="contained" startIcon={<AddOutlined />} onClick={() => edit(null)}>{t.admin.create}</Button>} />
      {error && !editing && <Notice kind="error">{error.message}</Notice>}

      {editing && (
        <Card sx={{ mt: 2.5, maxWidth: 760 }}><CardContent>
          <Stack component="form" key={editing.id ?? "new"} onSubmit={save} spacing={2.5}>
            {error && <Notice kind="error">{error.message}</Notice>}
            {fields.map((f) => (
              <StructureInput key={f.name} spec={f} value={editing.values[f.name]} preview={f.preview ? editing.values[f.preview] : null} error={error?.field(f.name)} languages={languages.data ?? []}
                onChange={(v) => setEditing(withSlug(editing, f.name, v))} />
            ))}
            <Stack direction="row" spacing={1.5}>
              <Button type="submit" variant="contained">{t.admin.save}</Button>
              <Button color="inherit" onClick={() => setEditing(null)}>{t.admin.cancel}</Button>
            </Stack>
          </Stack>
        </CardContent></Card>
      )}

      <Card sx={{ mt: 2.5 }}>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead><TableRow><TableCell>{s.fields.title}</TableCell><TableCell>{s.fields.slug}</TableCell><TableCell>{s.fields.language_id}</TableCell><TableCell align="right">{t.admin.actions}</TableCell></TableRow></TableHead>
            <TableBody>
              {rows.data?.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {labelOf(row)}
                    {row.is_published === false || row.is_active === false ? <Chip size="small" variant="outlined" label={t.admin.no} sx={{ ml: 1 }} /> : null}
                  </TableCell>
                  <TableCell sx={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{row.slug}</TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>{languageName(row.language_id) ?? "—"}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {canWrite && <Tooltip title={t.admin.edit}><IconButton aria-label={`${t.admin.edit}: ${labelOf(row)}`} onClick={() => edit(row)}><EditOutlined fontSize="small" /></IconButton></Tooltip>}
                    {canWrite && (
                      <Tooltip title={t.admin.delete}>
                        <IconButton aria-label={`${t.admin.delete}: ${labelOf(row)}`} onClick={() => window.confirm(t.admin.confirmDelete) && run(() => client.del(`/${kind}/${row.id}`))}><DeleteOutlineOutlined fontSize="small" /></IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </section>
  );
}

function StructureInput({ spec, value, preview, onChange, error, languages }: { spec: Spec; value: unknown; preview?: unknown; onChange: (v: unknown) => void; error?: string; languages: StructureRow[] }) {
  const id = `structure-${spec.name}`;
  const label = `${s.fields[spec.name] ?? spec.name}${spec.required ? " *" : ""}`;
  const str = value === null || value === undefined ? "" : String(value);

  if (spec.kind === "keywords") {
    return <KeywordsInput id={id} label={label} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} error={error} hint={t.admin.fields.keywordsHint} />;
  }
  if (spec.kind === "media") {
    return <MediaField label={label} value={value} previewUrl={typeof preview === "string" ? preview : null} onChange={onChange} error={error} />;
  }
  if (spec.kind === "bool") {
    return <FormControlLabel label={label} control={<Switch checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />} />;
  }

  const common = { id, label, error: !!error, helperText: error };
  const native = { select: { native: true }, inputLabel: { shrink: true } } as const;
  switch (spec.kind) {
    case "textarea":
    case "code":
      return <TextField {...common} multiline minRows={spec.kind === "code" ? 8 : 3} value={str} onChange={(e) => onChange(e.target.value)}
        slotProps={spec.kind === "code" ? { htmlInput: { style: { fontFamily: "var(--font-mono)", fontSize: 13 } } } : undefined} />;
    case "number":
      return <TextField {...common} type="number" value={str} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} sx={{ maxWidth: 200 }} />;
    case "language":
      return (
        <TextField {...common} select value={str} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} slotProps={native} sx={{ maxWidth: 320 }}>
          <option value="">{t.admin.fields.choose}</option>
          {languages.map((l) => <option key={l.id} value={l.id}>{labelOf(l)}</option>)}
        </TextField>
      );
    case "level":
      return (
        <TextField {...common} select value={str} onChange={(e) => onChange(e.target.value || null)} slotProps={native} sx={{ maxWidth: 320 }}>
          <option value="">—</option>
          {Object.entries(s.levels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </TextField>
      );
    default:
      return <TextField {...common} value={str} onChange={(e) => onChange(e.target.value)} />;
  }
}
