"use client";

import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CallMergeOutlined from "@mui/icons-material/CallMergeOutlined";
import LockOpenOutlined from "@mui/icons-material/LockOpenOutlined";
import LockResetOutlined from "@mui/icons-material/LockResetOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import { query } from "@/lib/admin/queries";
import type { One, Page, Role, Staff } from "@/lib/admin/types";
import { initials } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "./AdminProviders";
import { MergeDialog } from "./MergeDialog";
import { Notice, PageHeader, Pager } from "./ui";

const u = t.admin.users;
const ROLES: Role[] = ["volunteer", "editor", "admin"];
const PROVIDER = t.admin.profile.providerNames;

/** Foydalanuvchilar (faqat admin): qidiruv, rol, bloklash, parolni tiklash, birlashtirish, yangi hisob. */
export function UsersTable() {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ q: "", role: "", active: "", page: 1 });
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [creating, setCreating] = useState({ name: "", email: "", role: "volunteer" as Role });
  const [merging, setMerging] = useState<Staff | null>(null);
  const set = (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, page: 1, ...patch }));

  const users = useQuery({
    queryKey: ["users", filters],
    queryFn: () => client.get<Page<Staff>>(`/users${query(filters)}`),
    placeholderData: keepPreviousData,
  });

  async function run(work: () => Promise<string | null>) {
    setMessage(null);
    try {
      const text = await work();
      if (text) setMessage({ kind: "success", text });
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof AdminApiError ? e.message : t.auth.generic });
    }
  }

  const update = (user: Staff, patch: Partial<Pick<Staff, "role" | "is_active">>) =>
    run(async () => { await client.put(`/users/${user.id}`, patch); return null; });

  const reset = (user: Staff) => run(async () => {
    const res = await client.post<One<Staff & { temporary_password: string }>>(`/users/${user.id}/reset-password`);
    return u.temporaryPassword(res.data.name, res.data.temporary_password);
  });

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    return run(async () => {
      const res = await client.post<One<Staff & { temporary_password: string }>>("/users", creating);
      setCreating({ name: "", email: "", role: "volunteer" });
      return u.temporaryPassword(res.data.name, res.data.temporary_password);
    });
  };

  const searchUsers = (q: string) => client.get<Page<Staff>>(`/users${query({ q, per_page: 10 })}`)
    .then((r) => r.data.map((x) => ({ id: x.id, label: x.name, secondary: x.email })));

  return (
    <section>
      <PageHeader title={u.title} lead={u.lead} />
      <Card>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ p: 2 }}>
          <TextField label={t.admin.search} value={filters.q} onChange={(e) => set({ q: e.target.value })} sx={{ maxWidth: { sm: 280 } }} />
          <TextField select label={u.role} value={filters.role} onChange={(e) => set({ role: e.target.value })} sx={{ maxWidth: { sm: 200 } }}
            slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}>
            <option value="">{u.allRoles}</option>
            {ROLES.map((r) => <option key={r} value={r}>{t.admin.roles[r]}</option>)}
          </TextField>
          <TextField select label={u.status} value={filters.active} onChange={(e) => set({ active: e.target.value })} sx={{ maxWidth: { sm: 200 } }}
            slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}>
            <option value="">{u.allStatuses}</option>
            <option value="1">{u.active}</option>
            <option value="0">{u.banned}</option>
          </TextField>
        </Stack>
        {message && <Box sx={{ px: 2, pb: 2 }}><Notice kind={message.kind}>{message.text}</Notice></Box>}
        <TableContainer>
          <Table size="small" sx={{ minWidth: 820 }}>
            <TableHead>
              <TableRow>
                <TableCell>{u.name}</TableCell><TableCell>{u.role}</TableCell><TableCell>{u.status}</TableCell>
                <TableCell>{u.providers}</TableCell><TableCell align="right">{t.admin.actions}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.data?.data.map((user) => {
                const self = user.id === me.data?.id;
                return (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Avatar sx={{ width: 34, height: 34, fontSize: 13, bgcolor: "primary.light", color: "#fff" }}>{initials(user.name)}</Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{user.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <TextField select value={user.role} disabled={self} onChange={(e) => update(user, { role: e.target.value as Role })}
                        slotProps={{ select: { native: true }, htmlInput: { "aria-label": `${u.role}: ${user.name}` } }} sx={{ minWidth: 150 }}>
                        {ROLES.map((r) => <option key={r} value={r}>{t.admin.roles[r]}</option>)}
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={user.is_active ? u.active : u.banned} color={user.is_active ? "success" : "error"} variant={user.is_active ? "outlined" : "filled"} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
                        {user.has_password && <Chip size="small" variant="outlined" label="Email" />}
                        {user.providers.map((p) => <Chip key={p} size="small" variant="outlined" label={PROVIDER[p] ?? p} />)}
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      {!self && (user.is_active
                        ? <Tooltip title={u.ban}><IconButton aria-label={u.ban} onClick={() => update(user, { is_active: false })}><BlockOutlined fontSize="small" /></IconButton></Tooltip>
                        : <Tooltip title={u.unban}><IconButton aria-label={u.unban} onClick={() => update(user, { is_active: true })}><LockOpenOutlined fontSize="small" /></IconButton></Tooltip>)}
                      <Tooltip title={u.resetPassword}>
                        <IconButton aria-label={u.resetPassword} onClick={() => window.confirm(`${u.resetPassword}?`) && reset(user)}><LockResetOutlined fontSize="small" /></IconButton>
                      </Tooltip>
                      {!self && (
                        <Tooltip title={t.admin.merge.action}>
                          <IconButton aria-label={`${t.admin.merge.action}: ${user.name}`} onClick={() => setMerging(user)}><CallMergeOutlined fontSize="small" /></IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ pb: 2 }}><Pager meta={users.data?.meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} /></Box>
      </Card>

      <Card sx={{ mt: 3, maxWidth: 900 }}>
        <CardContent>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>{u.create}</Typography>
          <Stack component="form" onSubmit={create} direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <TextField label={u.name} required value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} />
            <TextField label={u.email} type="email" required value={creating.email} onChange={(e) => setCreating({ ...creating, email: e.target.value })} />
            <TextField select label={u.role} value={creating.role} onChange={(e) => setCreating({ ...creating, role: e.target.value as Role })}
              sx={{ minWidth: 170 }}>
              {ROLES.map((r) => <MenuItem key={r} value={r}>{t.admin.roles[r]}</MenuItem>)}
            </TextField>
            <Button type="submit" variant="contained" sx={{ flexShrink: 0 }}>{t.admin.create}</Button>
          </Stack>
        </CardContent>
      </Card>

      {merging && (
        <MergeDialog title={t.admin.merge.userTitle(merging.name)} lead={t.admin.merge.userLead} targetLabel={t.admin.merge.targetUser}
          sourceId={merging.id} search={searchUsers} onClose={() => setMerging(null)}
          onConfirm={async (into) => {
            const res = await client.post<One<Staff>>(`/users/${merging.id}/merge`, { into });
            setMessage({ kind: "success", text: t.admin.merge.done(res.data.name) });
            await queryClient.invalidateQueries({ queryKey: ["users"] });
          }} />
      )}
    </section>
  );
}
