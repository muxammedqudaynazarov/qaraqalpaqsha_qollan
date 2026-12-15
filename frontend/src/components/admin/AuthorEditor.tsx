"use client";

import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { AuthorItem, One } from "@/lib/admin/types";
import { displayName } from "@/lib/display";
import { AccountLink } from "./AccountLink";
import { useAdmin } from "./AdminProviders";
import { AuthorForm, type AuthorValues } from "./AuthorForm";
import { PageHeader } from "./ui";

/**
 * Bitta avtorni tahrirlash: anketa formasi va (faqat admin) akkauntga bog'lash.
 * Bog'langan anketani admin va egasi, tashqi avtorni muharrir ham tahrirlaydi (backend bilan bir xil).
 */
export function AuthorEditor({ id, admin, reviewer, onClose }: { id: number; admin: boolean; reviewer: boolean; onClose: () => void }) {
  const { client } = useAdmin();
  const queryClient = useQueryClient();
  const key = ["authors", "detail", id];
  const detail = useQuery({ queryKey: key, queryFn: () => client.get<One<AuthorItem>>(`/authors/${id}`).then((r) => r.data) });

  const update = async (author: AuthorItem) => {
    queryClient.setQueryData(key, author);
    await queryClient.invalidateQueries({ queryKey: ["authors"], predicate: (q) => q.queryKey[1] !== "detail" });
  };

  if (!detail.data) return <Stack sx={{ alignItems: "center", py: 8 }}><CircularProgress /></Stack>;
  const author = detail.data;

  async function save(values: AuthorValues) {
    const saved = (await client.put<One<AuthorItem>>(`/authors/${id}`, values)).data;
    await update(saved);
    return saved;
  }

  return (
    <section>
      <PageHeader title={displayName(author.name)} />
      <Stack spacing={2.5} sx={{ maxWidth: 1040 }}>
        {admin && <AccountLink author={author} onChanged={update} />}
        <AuthorForm key={`${author.id}-${author.user_id ?? "x"}`} author={author} withSlug={admin || (reviewer && author.user_id === null)} onSubmit={save} onCancel={onClose} />
      </Stack>
    </section>
  );
}
