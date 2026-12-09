"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { btn, inputClass, Labeled, Notice, textareaClass } from "@/components/admin/ui";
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

  return (
    <form onSubmit={submit} className="flex max-w-2xl flex-col gap-5" noValidate>
      <h1 className="text-2xl font-extrabold">{s.title}</h1>
      {error && <Notice kind="error">{error.message}</Notice>}
      {saved && <Notice kind="success">{t.admin.saved}</Notice>}
      <label className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={form.registration_open} onChange={(e) => setForm({ ...form, registration_open: e.target.checked })} /> {s.registrationOpen}
        </span>
        <span className="text-xs text-subtle">{s.registrationHint}</span>
      </label>
      <Labeled label={s.telegram} htmlFor="set-telegram" error={error?.field("telegram_url")}>
        <input id="set-telegram" type="url" value={form.telegram_url ?? ""} onChange={(e) => setForm({ ...form, telegram_url: e.target.value || null })} className={inputClass} placeholder="https://t.me/…" />
      </Labeled>
      <Labeled label={s.description} htmlFor="set-description" error={error?.field("site_description")}>
        <textarea id="set-description" rows={3} value={form.site_description ?? ""} onChange={(e) => setForm({ ...form, site_description: e.target.value || null })} className={textareaClass} />
      </Labeled>
      <Labeled label={s.google} htmlFor="set-google" error={error?.field("google_site_verification")} hint={s.verificationHint}>
        <input id="set-google" value={form.google_site_verification ?? ""} onChange={(e) => setForm({ ...form, google_site_verification: e.target.value.trim() || null })} className={`${inputClass} font-mono text-sm`} />
      </Labeled>
      <Labeled label={s.yandex} htmlFor="set-yandex" error={error?.field("yandex_verification")}>
        <input id="set-yandex" value={form.yandex_verification ?? ""} onChange={(e) => setForm({ ...form, yandex_verification: e.target.value.trim() || null })} className={`${inputClass} font-mono text-sm`} />
      </Labeled>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{s.popular}</legend>
        {form.popular_searches.map((row, i) => (
          <div key={i} className="flex gap-2">
            <input aria-label={s.label} placeholder={s.label} value={row.label} onChange={(e) => setRow(i, { label: e.target.value })} className={`${inputClass} max-w-40`} />
            <input aria-label={s.path} placeholder={s.path} value={row.path} onChange={(e) => setRow(i, { path: e.target.value })} className={`${inputClass} font-mono text-sm`} />
            <button type="button" className={btn.small} onClick={() => setForm({ ...form, popular_searches: form.popular_searches.filter((_, j) => j !== i) })}>✕</button>
          </div>
        ))}
        {form.popular_searches.length < 10 && (
          <button type="button" className={`${btn.small} w-fit`} onClick={() => setForm({ ...form, popular_searches: [...form.popular_searches, { label: "", path: "/" }] })}>{s.addRow}</button>
        )}
      </fieldset>
      <button type="submit" className={`${btn.primary} w-fit`}>{t.admin.save}</button>
    </form>
  );
}
