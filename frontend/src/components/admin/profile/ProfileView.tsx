"use client";

import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "../AdminProviders";
import { AuthorForm, type AuthorValues } from "../AuthorForm";
import { PageHeader } from "../ui";
import { SignInMethods } from "./SignInMethods";
import type { AuthorItem, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const p = t.admin.profile;

/** Profil: chapda saytdagi avtor ma'lumotlari, o'ngda kirish usullari (akkauntlarni ulash). */
export function ProfileView({ icons, params }: { icons: Partial<Record<string, string>>; params: Record<string, string | undefined> }) {
  const { client } = useAdmin();
  const queryClient = useQueryClient();
  const author = useQuery({ queryKey: ["me", "author"], queryFn: () => client.get<One<AuthorItem>>("/me/author").then((r) => r.data) });

  async function save(values: AuthorValues) {
    const res = await client.put<One<AuthorItem>>("/me/author", values);
    queryClient.setQueryData(["me", "author"], res.data);
    await queryClient.invalidateQueries({ queryKey: ["me"], predicate: (q) => q.queryKey[1] !== "author" });
    await queryClient.invalidateQueries({ queryKey: ["authors"] });
    return res.data;
  }

  return (
    <>
      <PageHeader title={p.title} />
      <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Typography variant="h6" component="h2">{p.authorCard}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>{p.lead}</Typography>
          {author.data && <AuthorForm key={`${author.data.id}-${author.data.user_id}`} author={author.data} withSlug={false} onSubmit={save} />}
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <SignInMethods icons={icons} params={params} />
        </Grid>
      </Grid>
    </>
  );
}
