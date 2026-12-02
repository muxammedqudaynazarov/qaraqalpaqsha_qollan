"use client";

import { useState } from "react";
import { AdminApiError, type AdminClient } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";
import { Field, FormError, primaryButton } from "./Field";
import { Turnstile } from "./Turnstile";

export function RegisterForm({ client, turnstileSiteKey, onSuccess }: { client: AdminClient; turnstileSiteKey: string | null; onSuccess: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "" });
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<AdminApiError | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (turnstileSiteKey && !token) {
      setMessage(t.auth.turnstile);
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await client.post("/register", { ...form, turnstile_token: token });
      onSuccess();
    } catch (e) {
      if (e instanceof AdminApiError) {
        setError(e);
        setMessage(e.status === 422 ? e.field("turnstile_token") ?? null : e.message);
      } else {
        setMessage(t.auth.generic);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <FormError message={message} />
      <Field label={t.auth.name} name="name" autoComplete="name" required value={form.name} onChange={set("name")} error={error?.field("name")} />
      <Field label={t.auth.email} name="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={error?.field("email")} />
      <Field label={t.auth.password} name="password" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} error={error?.field("password")} hint={t.auth.passwordHint} />
      <Field label={t.auth.passwordConfirm} name="password_confirmation" type="password" autoComplete="new-password" required value={form.password_confirmation} onChange={set("password_confirmation")} />
      {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />}
      <button type="submit" className={primaryButton} disabled={busy}>{t.auth.registerButton}</button>
    </form>
  );
}
