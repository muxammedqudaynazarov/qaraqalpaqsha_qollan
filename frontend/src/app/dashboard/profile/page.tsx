"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProviders";
import { AuthorForm, type AuthorValues } from "@/components/admin/AuthorForm";
import { useMe } from "@/lib/admin/hooks";
import type { AuthorItem, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const p = t.admin.profile;

export default function ProfilePage() {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const author = useQuery({ queryKey: ["me", "author"], queryFn: () => client.get<One<AuthorItem>>("/me/author").then((r) => r.data) });

  async function save(values: AuthorValues) {
    await client.put("/me/author", values);
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    await queryClient.invalidateQueries({ queryKey: ["authors"] });
  }

  return (
    <section className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-extrabold">{p.title}</h1>
        <p className="mt-1 text-muted">{p.lead}</p>
      </div>
      {author.data && <AuthorForm key={author.data.id} author={author.data} withSlug={false} onSubmit={save} />}
      {me.data && (
        <div className="max-w-2xl rounded-xl border border-line p-5 text-sm">
          <h2 className="font-bold">{p.account}</h2>
          <p className="mt-2">{me.data.email} · {t.admin.roles[me.data.role]}</p>
          <p className="mt-1 text-muted">{p.connected}: {me.data.providers.length ? me.data.providers.join(", ") : "—"}</p>
          {!me.data.has_password && <p className="mt-1 text-muted">{p.noPassword}</p>}
          <Link href="/dashboard/password" className="mt-3 inline-block">{p.changePassword} →</Link>
        </div>
      )}
    </section>
  );
}
