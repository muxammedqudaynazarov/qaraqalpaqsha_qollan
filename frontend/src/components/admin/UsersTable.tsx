"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import { query } from "@/lib/admin/queries";
import type { One, Page, Role, Staff } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "./AdminProviders";
import { btn, inputClass, Notice, Pager } from "./ui";

const u = t.admin.users;
const ROLES: Role[] = ["volunteer", "editor", "admin"];

/** Foydalanuvchilar (faqat admin): qidiruv, rol, bloklash, parolni tiklash, yangi hisob. */
export function UsersTable() {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ q: "", role: "", active: "", page: 1 });
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [creating, setCreating] = useState({ name: "", email: "", role: "volunteer" as Role });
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

  return (
    <section>
      <h1 className="text-2xl font-extrabold">{u.title}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input aria-label={t.admin.search} placeholder={t.admin.search} value={filters.q} onChange={(e) => set({ q: e.target.value })} className={`${inputClass} max-w-xs`} />
        <select aria-label={u.role} value={filters.role} onChange={(e) => set({ role: e.target.value })} className={`${inputClass} max-w-48`}>
          <option value="">{u.allRoles}</option>
          {ROLES.map((r) => <option key={r} value={r}>{t.admin.roles[r]}</option>)}
        </select>
        <select aria-label={u.status} value={filters.active} onChange={(e) => set({ active: e.target.value })} className={`${inputClass} max-w-48`}>
          <option value="">{u.allStatuses}</option>
          <option value="1">{u.active}</option>
          <option value="0">{u.banned}</option>
        </select>
      </div>
      {message && <div className="mt-4"><Notice kind={message.kind}>{message.text}</Notice></div>}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-subtle">
              <th className="py-2 pr-3">{u.name}</th><th className="pr-3">{u.email}</th><th className="pr-3">{u.role}</th>
              <th className="pr-3">{u.status}</th><th className="pr-3">{u.providers}</th><th>{t.admin.actions}</th>
            </tr>
          </thead>
          <tbody>
            {users.data?.data.map((user) => {
              const self = user.id === me.data?.id;
              return (
                <tr key={user.id} className="border-t border-line">
                  <td className="py-2.5 pr-3 font-medium">{user.name}</td>
                  <td className="pr-3 text-muted">{user.email}</td>
                  <td className="pr-3">
                    <select aria-label={`${u.role}: ${user.name}`} value={user.role} disabled={self} onChange={(e) => update(user, { role: e.target.value as Role })} className="h-8 rounded-md border border-line bg-white px-2">
                      {ROLES.map((r) => <option key={r} value={r}>{t.admin.roles[r]}</option>)}
                    </select>
                  </td>
                  <td className="pr-3">{user.is_active ? u.active : <b className="text-[#8a3a33]">{u.banned}</b>}</td>
                  <td className="pr-3 text-muted">{[user.has_password ? "email" : null, ...user.providers].filter(Boolean).join(", ")}</td>
                  <td className="flex flex-wrap gap-2 py-2">
                    {!self && (user.is_active
                      ? <button type="button" className={btn.small} onClick={() => update(user, { is_active: false })}>{u.ban}</button>
                      : <button type="button" className={btn.small} onClick={() => update(user, { is_active: true })}>{u.unban}</button>)}
                    <button type="button" className={btn.small} onClick={() => window.confirm(`${u.resetPassword}?`) && reset(user)}>{u.resetPassword}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pager meta={users.data?.meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />

      <form onSubmit={create} className="mt-10 flex max-w-3xl flex-wrap items-end gap-3 rounded-xl border border-line p-4">
        <h2 className="w-full font-bold">{u.create}</h2>
        <input aria-label={u.name} placeholder={u.name} required value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} className={`${inputClass} max-w-56`} />
        <input aria-label={u.email} placeholder={u.email} type="email" required value={creating.email} onChange={(e) => setCreating({ ...creating, email: e.target.value })} className={`${inputClass} max-w-64`} />
        <select aria-label={u.role} value={creating.role} onChange={(e) => setCreating({ ...creating, role: e.target.value as Role })} className={`${inputClass} max-w-40`}>
          {ROLES.map((r) => <option key={r} value={r}>{t.admin.roles[r]}</option>)}
        </select>
        <button type="submit" className={btn.primary}>{t.admin.create}</button>
      </form>
    </section>
  );
}
