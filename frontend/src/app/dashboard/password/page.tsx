"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { Field, FormError, primaryButton } from "@/components/auth/Field";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import { t } from "@/lib/i18n/kaa";

export default function PasswordPage() {
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [error, setError] = useState<AdminApiError | null>(null);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await client.put("/me/password", form);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      router.replace("/dashboard");
    } catch (e) {
      setError(e instanceof AdminApiError ? e : new AdminApiError(0, t.auth.generic));
    }
  }

  return (
    <section className="max-w-[420px]">
      <h1 className="text-2xl font-extrabold">{t.admin.password.title}</h1>
      <p className="mt-1 text-muted">{t.admin.password.lead}</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
        <FormError message={error && !error.errors ? error.message : null} />
        {me.data?.has_password !== false && (
          <Field label={t.admin.password.current} name="current_password" type="password" autoComplete="current-password"
            value={form.current_password} onChange={set("current_password")} error={error?.field("current_password")} />
        )}
        <Field label={t.admin.password.next} name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={set("password")} error={error?.field("password")} hint={t.auth.passwordHint} />
        <Field label={t.admin.password.confirm} name="password_confirmation" type="password" autoComplete="new-password"
          value={form.password_confirmation} onChange={set("password_confirmation")} />
        <button type="submit" className={primaryButton}>{t.admin.save}</button>
      </form>
    </section>
  );
}
