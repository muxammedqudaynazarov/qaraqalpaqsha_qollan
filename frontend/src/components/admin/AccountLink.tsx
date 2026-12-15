"use client";

import LinkOffOutlined from "@mui/icons-material/LinkOffOutlined";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { query } from "@/lib/admin/queries";
import type { AuthorItem, One, Page, Staff } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "./AdminProviders";

const a = t.admin.authorsPage;
type Option = { id: number; label: string };

/** Faqat admin: avtorni foydalanuvchi akkauntiga bog'lash yoki ajratish (backend PUT /authors/{id}/user). */
export function AccountLink({ author, onChanged }: { author: AuthorItem; onChanged: (author: AuthorItem) => void }) {
  const { client } = useAdmin();
  const [input, setInput] = useState("");
  const [target, setTarget] = useState<Option | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const users = useQuery({
    queryKey: ["account-link", input],
    queryFn: () => client.get<Page<Staff>>(`/users${query({ q: input.trim(), per_page: 10 })}`)
      .then((r) => r.data.map((u) => ({ id: u.id, label: `${u.name} (${u.email})` }))),
    enabled: author.user_id === null,
    placeholderData: keepPreviousData,
  });

  async function change(userId: number | null) {
    if (userId === null && !window.confirm(a.unlinkConfirm)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await client.put<One<AuthorItem>>(`/authors/${author.id}/user`, { user_id: userId });
      setTarget(null);
      onChanged(res.data);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.field("user_id") ?? e.message : t.auth.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2" sx={{ fontSize: 17 }}>{a.account}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>{a.accountLead}</Typography>
        {author.user_id !== null ? (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
            <div>
              <Typography sx={{ fontWeight: 600 }}>{author.user?.name}</Typography>
              <Typography variant="body2" color="text.secondary">{author.user?.email}</Typography>
            </div>
            <Button color="inherit" variant="outlined" startIcon={<LinkOffOutlined />} disabled={busy} onClick={() => change(null)}>{a.unlink}</Button>
          </Stack>
        ) : (
          <Stack spacing={1.5}>
            <Typography variant="body2">{a.accountNone}</Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Autocomplete
                sx={{ flex: 1 }}
                options={users.data ?? []}
                value={target}
                onChange={(_, value) => setTarget(value)}
                inputValue={input}
                onInputChange={(_, value) => setInput(value)}
                filterOptions={(x) => x}
                isOptionEqualToValue={(x, y) => x.id === y.id}
                loading={users.isFetching}
                noOptionsText={t.admin.merge.noOptions}
                renderInput={(params) => <TextField {...params} label={a.accountPick} />}
              />
              <Button variant="contained" disabled={!target || busy} onClick={() => target && change(target.id)}>{a.link}</Button>
            </Stack>
          </Stack>
        )}
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </CardContent>
    </Card>
  );
}
