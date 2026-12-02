"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { useAdmin } from "@/components/admin/AdminProviders";
import { AuthorForm, type AuthorValues } from "@/components/admin/AuthorForm";
import { btn, inputClass, Notice, Pager } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { useAuthorsSearch } from "@/lib/admin/queries";
import type { AuthorItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

const a = t.admin.authorsPage;

export default function AuthorsPage() {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AuthorItem | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const authors = useAuthorsSearch(q, page, 30);
  const reviewer = isReviewer(me.data);
  const canEdit = (author: AuthorItem) => reviewer || author.user_id === me.data?.id;

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["authors"] });

  async function save(values: AuthorValues) {
    if (editing === "new") await client.post("/authors", values);
    else if (editing) await client.put(`/authors/${editing.id}`, values);
    await refresh();
    setEditing(null);
  }

  async function remove(author: AuthorItem) {
    setError(null);
    try {
      await client.del(`/authors/${author.id}`);
      await refresh();
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : t.auth.generic);
    }
  }

  if (editing) {
    return (
      <section>
        <h1 className="mb-5 text-2xl font-extrabold">{editing === "new" ? `${a.title}: ${t.admin.create}` : editing.name}</h1>
        <AuthorForm author={editing === "new" ? null : editing} withSlug={reviewer} onSubmit={save} onCancel={() => setEditing(null)} />
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{a.title}</h1>
        {reviewer && <button type="button" className={btn.primary} onClick={() => setEditing("new")}>{t.admin.create}</button>}
      </div>
      <p className="mt-1 text-muted">{a.lead}</p>
      <input aria-label={t.admin.search} placeholder={t.admin.search} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={`${inputClass} mt-5 max-w-xs`} />
      {error && <div className="mt-4"><Notice kind="error">{error}</Notice></div>}
      <ul className="mt-5 flex flex-col">
        {authors.data?.data.map((author) => (
          <li key={author.id} className="flex flex-wrap items-center gap-3 border-t border-line py-3 text-sm">
            <AuthorAvatar name={author.name} url={author.avatar_url} size={36} />
            <span className="min-w-0 flex-1">
              <a href={paths.author(author.slug)} target="_blank" rel="noopener noreferrer" className="font-semibold">{author.name}</a>
              <span className="ml-2 text-xs text-subtle">{author.user_id ? a.linked : a.external}</span>
              {author.bio && <span className="block truncate text-muted">{author.bio}</span>}
            </span>
            {canEdit(author) && <button type="button" className={btn.small} onClick={() => setEditing(author)}>{t.admin.edit}</button>}
            {reviewer && !author.user_id && <button type="button" className={btn.small} onClick={() => window.confirm(t.admin.confirmDelete) && remove(author)}>{t.admin.delete}</button>}
          </li>
        ))}
      </ul>
      <Pager meta={authors.data?.meta} onPage={setPage} />
    </section>
  );
}
