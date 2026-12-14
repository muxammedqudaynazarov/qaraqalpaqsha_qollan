"use client";

import CloseOutlined from "@mui/icons-material/CloseOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { KeywordsInput } from "@/components/admin/content/KeywordsInput";
import { Notice, PageHeader } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import { t } from "@/lib/i18n/kaa";

type SettingsData = {
  telegram_url: string | null;
  site_description: string | null;
  popular_searches: { label: string; path: string }[];
  registration_open: boolean;
  google_site_verification: string | null;
  yandex_verification: string | null;
  seo_title?: string | null;
  seo_keywords?: string[];
};

const s = t.admin.settingsPage;

export default function SettingsPage() {
  const { client } = useAdmin();
  const me = useMe();
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => client.get<{ data: SettingsData }>("/settings").then((r) => r.data),
    enabled: me.data?.role === "admin",
  });

  if (me.data && me.data.role !== "admin") return <Notice>{t.admin.content.readOnly}</Notice>;
  if (!settings.data) return <p className="text-muted">{t.admin.loading}</p>;
  return <SettingsForm initial={settings.data} save={(data) => client.put<{ data: SettingsData }>("/settings", data).then((r) => r.data)} />;
}

function SettingsForm({ initial, save }: { initial: SettingsData; save: (data: SettingsData) => Promise<SettingsData> }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<AdminApiError | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    try {
      const next = await save({ ...form, popular_searches: form.popular_searches.filter((p) => p.label.trim() && p.path.trim()) });
      setForm(next);
      queryClient.setQueryData(["settings"], next);
      setSaved(true);
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    }
  }

  const setRow = (i: number, patch: Partial<{ label: string; path: string }>) =>
    setForm({ ...form, popular_searches: form.popular_searches.map((row, j) => (j === i ? { ...row, ...patch } : row)) });

  const mono = { htmlInput: { style: { fontFamily: "var(--font-mono)", fontSize: 14 } } };

  return (
    <Box component="form" onSubmit={submit} noValidate sx={{ maxWidth: 760 }}>
      <PageHeader title={s.title} />
      <Stack spacing={2.5}>
        {error && <Notice kind="error">{error.message}</Notice>}
        {saved && <Notice kind="success">{t.admin.saved}</Notice>}
        <Card><CardContent>
          <Stack spacing={2.5}>
            <Box>
              <FormControlLabel label={s.registrationOpen}
                control={<Switch checked={form.registration_open} onChange={(e) => setForm({ ...form, registration_open: e.target.checked })} />} />
              <Typography variant="caption" color="text.secondary" component="p">{s.registrationHint}</Typography>
            </Box>
            <TextField id="set-telegram" label={s.telegram} type="url" placeholder="https://t.me/…" value={form.telegram_url ?? ""}
              onChange={(e) => setForm({ ...form, telegram_url: e.target.value || null })} error={!!error?.field("telegram_url")} helperText={error?.field("telegram_url")} />
            <TextField id="set-description" label={s.description} multiline minRows={3} value={form.site_description ?? ""}
              onChange={(e) => setForm({ ...form, site_description: e.target.value || null })} error={!!error?.field("site_description")} helperText={error?.field("site_description")} />
          </Stack>
        </CardContent></Card>
        <Card><CardContent>
          <Stack spacing={2.5}>
            <TextField id="set-seo-title" label={s.seoTitle} value={form.seo_title ?? ""} slotProps={{ htmlInput: { maxLength: 70 } }}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value || null })}
              error={!!error?.field("seo_title")} helperText={error?.field("seo_title") ?? s.seoTitleHint} />
            <KeywordsInput id="set-seo-keywords" label={s.seoKeywords} value={form.seo_keywords ?? []} max={30}
              onChange={(seo_keywords) => setForm({ ...form, seo_keywords })} error={error?.field("seo_keywords")} hint={t.admin.fields.keywordsHint} />
            <TextField id="set-google" label={s.google} value={form.google_site_verification ?? ""} slotProps={mono}
              onChange={(e) => setForm({ ...form, google_site_verification: e.target.value.trim() || null })}
              error={!!error?.field("google_site_verification")} helperText={error?.field("google_site_verification") ?? s.verificationHint} />
            <TextField id="set-yandex" label={s.yandex} value={form.yandex_verification ?? ""} slotProps={mono}
              onChange={(e) => setForm({ ...form, yandex_verification: e.target.value.trim() || null })}
              error={!!error?.field("yandex_verification")} helperText={error?.field("yandex_verification")} />
          </Stack>
        </CardContent></Card>
        <Card><CardContent>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 2 }}>{s.popular}</Typography>
          <Stack spacing={1.5}>
            {form.popular_searches.map((row, i) => (
              <Stack key={i} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <TextField label={s.label} value={row.label} onChange={(e) => setRow(i, { label: e.target.value })} sx={{ maxWidth: 220 }} />
                <TextField label={s.path} value={row.path} onChange={(e) => setRow(i, { path: e.target.value })} slotProps={mono} />
                <IconButton aria-label={`${t.admin.delete}: ${row.label || s.label}`} onClick={() => setForm({ ...form, popular_searches: form.popular_searches.filter((_, j) => j !== i) })}>
                  <CloseOutlined fontSize="small" />
                </IconButton>
              </Stack>
            ))}
            {form.popular_searches.length < 10 && (
              <Box><Button onClick={() => setForm({ ...form, popular_searches: [...form.popular_searches, { label: "", path: "/" }] })}>{s.addRow}</Button></Box>
            )}
          </Stack>
        </CardContent></Card>
        <Box><Button type="submit" variant="contained">{t.admin.save}</Button></Box>
      </Stack>
    </Box>
  );
}
