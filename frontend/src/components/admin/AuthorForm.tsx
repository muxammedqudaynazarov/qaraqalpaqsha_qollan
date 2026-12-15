"use client";

import AddOutlined from "@mui/icons-material/AddOutlined";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useId, useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { AdminApiError } from "@/lib/admin/client";
import type { AuthorItem } from "@/lib/admin/types";
import { authorSummary, NETWORKS, STATUS_LABELS, type AuthorStatus, type Education, type Experience } from "@/lib/authorProfile";
import { t } from "@/lib/i18n/kaa";
import { followSlug } from "@/lib/slug";
import { KeywordsInput } from "./content/KeywordsInput";
import { MediaPicker } from "./editor/MediaPicker";
import { Notice } from "./ui";

const a = t.admin.authorsPage;
const MAX_ENTRIES = 6;

/** Forma holatida yillar matn (bo'sh maydon), yuborishda son yoki null. */
type Row = Record<string, string>;

export type AuthorValues = {
  name: string; slug?: string; headline: string | null; status: AuthorStatus | null; bio: string;
  avatar_media_id: number | null; cover_media_id: number | null;
  city: string | null; region: string | null; country: string | null;
  education: Education[]; experience: Experience[]; skills: string[];
  email: string | null; phone: string | null; links: Record<string, string>;
};

type EntryField = { key: string; label: string; required?: boolean; year?: boolean; size: number };

const EDUCATION: EntryField[] = [
  { key: "school", label: a.school, required: true, size: 6 },
  { key: "field", label: a.field, size: 6 },
  { key: "start", label: a.start, year: true, size: 3 },
  { key: "end", label: a.end, year: true, size: 3 },
];
const EXPERIENCE: EntryField[] = [
  { key: "org", label: a.org, required: true, size: 6 },
  { key: "role", label: a.role, size: 6 },
  { key: "start", label: a.start, year: true, size: 3 },
  { key: "end", label: a.end, year: true, size: 3 },
];

const toRows = (rows: object[]): Row[] => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === null ? "" : String(v)])));
const fromRows = (rows: Row[], fields: EntryField[]) => rows.map((r) => Object.fromEntries(fields.map((f) => {
  const v = (r[f.key] ?? "").trim();
  return [f.key, v === "" ? null : f.year ? Number(v) : v];
})));
const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

const initial = (author: AuthorItem | null) => ({
  name: author?.name ?? "", slug: author?.slug ?? "", headline: author?.headline ?? "", status: author?.status ?? "",
  bio: author?.bio ?? "", city: author?.city ?? "", region: author?.region ?? "", country: author?.country ?? "",
  email: author?.email ?? "", phone: author?.phone ?? "", skills: author?.skills ?? [],
  links: { ...(author?.links ?? {}) } as Record<string, string>,
  avatar_media_id: author?.avatar_media_id ?? null, cover_media_id: author?.cover_media_id ?? null,
});

/**
 * Muallif anketasi (o'z profili, admin va muharrir uchun umumiy): LinkedIn uslubidagi bo'limlar.
 * `onSubmit` saqlangan avtorni qaytarsa, forma tozalangan qiymatlarni (masalan, `@user` → havola) ko'rsatadi.
 */
export function AuthorForm({ author, withSlug, onSubmit, onCancel }: {
  author: AuthorItem | null; withSlug: boolean; onSubmit: (values: AuthorValues) => Promise<AuthorItem | void>; onCancel?: () => void;
}) {
  const [v, setV] = useState(() => initial(author));
  const [education, setEducation] = useState<Row[]>(toRows(author?.education ?? []));
  const [experience, setExperience] = useState<Row[]>(toRows(author?.experience ?? []));
  const [avatarUrl, setAvatarUrl] = useState(author?.avatar_url ?? null);
  const [coverUrl, setCoverUrl] = useState(author?.cover_url ?? null);
  const [picking, setPicking] = useState<"avatar" | "cover" | null>(null);
  const [error, setError] = useState<AdminApiError | null>(null);
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<typeof v>) => setV({ ...v, ...patch });
  const err = (field: string) => error?.field(field);

  const values = (): AuthorValues => ({
    name: v.name, headline: orNull(v.headline), status: (v.status || null) as AuthorStatus | null, bio: v.bio,
    avatar_media_id: v.avatar_media_id, cover_media_id: v.cover_media_id,
    city: orNull(v.city), region: orNull(v.region), country: orNull(v.country),
    education: fromRows(education, EDUCATION) as Education[], experience: fromRows(experience, EXPERIENCE) as Experience[],
    skills: v.skills, email: orNull(v.email), phone: orNull(v.phone),
    links: Object.fromEntries(Object.entries(v.links).map(([k, x]) => [k, x.trim()]).filter(([, x]) => x !== "")),
    ...(withSlug && v.slug ? { slug: v.slug } : {}),
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    try {
      const result = await onSubmit(values());
      if (result) {
        setV(initial(result));
        setEducation(toRows(result.education));
        setExperience(toRows(result.experience));
      }
      setSaved(true);
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    }
  }

  const stats = author?.public_stats;
  const summary = stats ? authorSummary({ ...values(), name: v.name || "?", links: values().links, ...stats }) : null;

  return (
    <Stack component="form" onSubmit={submit} spacing={2.5} noValidate>
      {error && !error.errors && <Notice kind="error">{error.message}</Notice>}
      {error?.errors && <Notice kind="error">{a.fixErrors}</Notice>}
      {saved && <Notice kind="success">{t.admin.saved}</Notice>}

      <Section title={a.basics}>
        <Box sx={{ position: "relative", mb: 6 }}>
          <Box sx={{
            height: 128, borderRadius: 2, border: 1, borderColor: "divider",
            background: coverUrl ? `center / cover no-repeat url("${coverUrl}")` : "linear-gradient(120deg, #e6f4f2 0%, #f2f6f5 55%, #eef1f6 100%)",
          }} />
          <Box sx={{ position: "absolute", left: 20, bottom: -40, borderRadius: "50%", border: "4px solid #fff", lineHeight: 0, bgcolor: "#fff" }}>
            <AuthorAvatar name={v.name || "?"} url={avatarUrl} size={84} />
          </Box>
          <Stack direction="row" spacing={1} sx={{ position: "absolute", right: 12, bottom: -48 }}>
            <Button size="small" variant="outlined" onClick={() => setPicking("avatar")}>{a.avatar}</Button>
            {v.avatar_media_id && <Button size="small" color="inherit" onClick={() => { set({ avatar_media_id: null }); setAvatarUrl(author?.avatar_media_id ? null : author?.avatar_url ?? null); }}>{t.admin.media.remove}</Button>}
            <Button size="small" variant="outlined" onClick={() => setPicking("cover")}>{a.cover}</Button>
            {v.cover_media_id && <Button size="small" color="inherit" onClick={() => { set({ cover_media_id: null }); setCoverUrl(null); }}>{t.admin.media.remove}</Button>}
          </Stack>
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField id="author-name" label={a.name} required fullWidth value={v.name} error={!!err("name")} helperText={err("name")}
              onChange={(e) => set({ name: e.target.value, slug: author === null && withSlug ? followSlug(v.name, v.slug, e.target.value) : v.slug })} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField id="author-status" label={a.status} select fullWidth value={v.status} onChange={(e) => set({ status: e.target.value as AuthorStatus | "" })}
              error={!!err("status")} helperText={err("status")} slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}>
              <option value="">{a.statusNone}</option>
              {Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </TextField>
          </Grid>
          <Grid size={12}>
            <TextField id="author-headline" label={a.headline} fullWidth value={v.headline} onChange={(e) => set({ headline: e.target.value })}
              error={!!err("headline")} helperText={err("headline") ?? a.headlineHint} slotProps={{ htmlInput: { maxLength: 140 } }} />
          </Grid>
          {withSlug && (
            <Grid size={12}>
              <TextField id="author-slug" label={t.admin.fields.slug} fullWidth value={v.slug} onChange={(e) => set({ slug: e.target.value })}
                error={!!err("slug")} helperText={err("slug") ?? t.admin.fields.slugHint} slotProps={{ htmlInput: { style: { fontFamily: "var(--font-mono)" } } }} />
            </Grid>
          )}
        </Grid>
      </Section>

      <Section title={a.about}>
        <TextField id="author-bio" label={a.bio} multiline minRows={4} fullWidth value={v.bio} onChange={(e) => set({ bio: e.target.value })}
          error={!!err("bio")} helperText={err("bio") ?? `${a.bioHint} ${v.bio.length}/3000`} slotProps={{ htmlInput: { maxLength: 3000 } }} />
      </Section>

      <EntryList title={a.education} fields={EDUCATION} rows={education} onChange={setEducation} addLabel={a.addEducation} errorPrefix="education" error={err} />
      <EntryList title={a.experience} fields={EXPERIENCE} rows={experience} onChange={setExperience} addLabel={a.addExperience} errorPrefix="experience" error={err} />

      <Section title={a.location} lead={a.locationHint}>
        <Grid container spacing={2}>
          {(["city", "region", "country"] as const).map((key) => (
            <Grid key={key} size={{ xs: 12, md: 4 }}>
              <TextField id={`author-${key}`} label={a[key]} fullWidth value={v[key]} onChange={(e) => set({ [key]: e.target.value })}
                error={!!err(key)} helperText={err(key)} />
            </Grid>
          ))}
        </Grid>
      </Section>

      <Section title={a.skills}>
        <KeywordsInput id="author-skills" label={a.skills} value={v.skills} onChange={(skills) => set({ skills })} hint={a.skillsHint} error={err("skills")} />
      </Section>

      <Section title={a.contacts} lead={a.publicHint}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField id="author-email" label={a.email} type="email" fullWidth value={v.email} onChange={(e) => set({ email: e.target.value })}
              error={!!err("email")} helperText={err("email")} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField id="author-phone" label={a.phone} type="tel" fullWidth value={v.phone} placeholder="+998 90 123 45 67" onChange={(e) => set({ phone: e.target.value })}
              error={!!err("phone")} helperText={err("phone")} />
          </Grid>
          {NETWORKS.map((n) => (
            <Grid key={n.key} size={{ xs: 12, md: 6 }}>
              <TextField id={`author-${n.key}`} label={n.label} fullWidth value={v.links[n.key] ?? ""}
                placeholder={n.username ? a.networkPlaceholder : "https://"}
                onChange={(e) => set({ links: { ...v.links, [n.key]: e.target.value } })}
                error={!!err(`links.${n.key}`)} helperText={err(`links.${n.key}`)} />
            </Grid>
          ))}
        </Grid>
      </Section>

      {summary !== null && <SummaryPreview text={summary} noPage={stats?.published_count === 0} />}

      <Paper variant="outlined" sx={{ p: 1.5, position: "sticky", bottom: 12, zIndex: 2, display: "flex", gap: 1.5 }}>
        <Button type="submit" variant="contained">{t.admin.save}</Button>
        {onCancel && <Button variant="outlined" color="inherit" onClick={onCancel}>{t.admin.cancel}</Button>}
      </Paper>

      {picking && (
        <MediaPicker onClose={() => setPicking(null)} onPick={(m) => {
          if (picking === "avatar") { set({ avatar_media_id: m.id }); setAvatarUrl(m.url); }
          else { set({ cover_media_id: m.id }); setCoverUrl(m.url); }
          setPicking(null);
        }} />
      )}
    </Stack>
  );
}

function Section({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2" sx={{ fontSize: 17 }}>{title}</Typography>
        {lead && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{lead}</Typography>}
        <Box sx={{ mt: 2 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}

/** O'qish yoki ish joylari: har biri alohida guruh, qo'shish/o'chirish bilan. */
function EntryList({ title, fields, rows, onChange, addLabel, errorPrefix, error }: {
  title: string; fields: EntryField[]; rows: Row[]; onChange: (rows: Row[]) => void; addLabel: string;
  errorPrefix: string; error: (field: string) => string | undefined;
}) {
  const id = useId();
  const update = (i: number, key: string, value: string) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  return (
    <Section title={title}>
      <Stack spacing={2}>
        {rows.map((row, i) => (
          <Box key={i} role="group" aria-label={`${title} ${i + 1}`} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, position: "relative" }}>
            <Grid container spacing={2} sx={{ pr: 5 }}>
              {fields.map((f) => (
                <Grid key={f.key} size={{ xs: f.year ? 6 : 12, md: f.size }}>
                  <TextField id={`${id}-${i}-${f.key}`} label={f.label} required={f.required} fullWidth size="small" value={row[f.key] ?? ""}
                    type={f.year ? "number" : "text"} slotProps={{ htmlInput: f.year ? { min: 1950, max: 2040, inputMode: "numeric" } : { maxLength: 160 } }}
                    onChange={(e) => update(i, f.key, e.target.value)}
                    error={!!error(`${errorPrefix}.${i}.${f.key}`)} helperText={error(`${errorPrefix}.${i}.${f.key}`)} />
                </Grid>
              ))}
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: "flex", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">{a.endHint}</Typography>
              </Grid>
            </Grid>
            <Tooltip title={a.removeEntry}>
              <IconButton aria-label={a.removeEntry} size="small" onClick={() => onChange(rows.filter((_, j) => j !== i))} sx={{ position: "absolute", top: 10, right: 8 }}>
                <DeleteOutlineOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ))}
        {rows.length < MAX_ENTRIES && (
          <Box>
            <Button startIcon={<AddOutlined />} onClick={() => onChange([...rows, Object.fromEntries(fields.map((f) => [f.key, ""]))])}>{addLabel}</Button>
          </Box>
        )}
      </Stack>
    </Section>
  );
}

function SummaryPreview({ text, noPage }: { text: string; noPage: boolean }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  return (
    <Card component="section" aria-labelledby={id} sx={{ bgcolor: "#f2f6f5", borderColor: "#cfe3df" }}>
      <CardContent>
        <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Typography id={id} variant="h6" component="h2" sx={{ fontSize: 17 }}>{a.summaryTitle}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{a.summaryLead}</Typography>
          </Box>
          <Button size="small" variant="outlined" startIcon={<ContentCopyOutlined fontSize="small" />} sx={{ flexShrink: 0 }}
            onClick={() => { void navigator.clipboard?.writeText(text); setCopied(true); }}>
            {copied ? a.copied : a.copy}
          </Button>
        </Stack>
        <Typography sx={{ mt: 2, p: 2, bgcolor: "#fff", borderRadius: 2, border: 1, borderColor: "divider", lineHeight: 1.7 }}>{text}</Typography>
        {noPage && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{a.summaryNoPage}</Typography>}
      </CardContent>
    </Card>
  );
}
