"use client";

import { useState } from "react";
import { AdminApiError, type AdminClient } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";
import { Field, FormError, primaryButton } from "./Field";

export function LoginForm({ client, onSuccess }: { client: AdminClient; onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await client.post("/login", { email, password });
      onSuccess();
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : t.auth.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <FormError message={error} />
      <Field label={t.auth.email} name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label={t.auth.password} name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" className={primaryButton} disabled={busy}>{t.auth.loginButton}</button>
    </form>
  );
}
