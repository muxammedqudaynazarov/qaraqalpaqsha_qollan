"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { Notice, PageHeader } from "@/components/admin/ui";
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
  const set = (key: keyof typeof form) => (value: string) => setForm({ ...form, [key]: value });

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
    <Box sx={{ maxWidth: 480 }}>
      <PageHeader title={t.admin.password.title} lead={t.admin.password.lead} />
      <Card><CardContent>
        <Stack component="form" onSubmit={submit} noValidate spacing={2.5}>
          {error && !error.errors && <Notice kind="error">{error.message}</Notice>}
          {me.data?.has_password !== false && (
            <TextField id="current_password" label={t.admin.password.current} type="password" autoComplete="current-password"
              value={form.current_password} onChange={(e) => set("current_password")(e.target.value)}
              error={!!error?.field("current_password")} helperText={error?.field("current_password")} />
          )}
          <TextField id="password" label={t.admin.password.next} type="password" autoComplete="new-password"
            value={form.password} onChange={(e) => set("password")(e.target.value)}
            error={!!error?.field("password")} helperText={error?.field("password") ?? t.auth.passwordHint} />
          <TextField id="password_confirmation" label={t.admin.password.confirm} type="password" autoComplete="new-password"
            value={form.password_confirmation} onChange={(e) => set("password_confirmation")(e.target.value)} />
          <Box><Button type="submit" variant="contained">{t.admin.save}</Button></Box>
        </Stack>
      </CardContent></Card>
    </Box>
  );
}
