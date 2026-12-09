"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { formatDate, Notice } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { isApprover, useMe } from "@/lib/admin/hooks";
import type { EditSuggestion, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { FieldDiff } from "./DiffView";
import { SuggestionStatus } from "./SuggestionStatus";

const s = t.admin.suggestions;
const HTML_FIELDS = new Set(["body_html", "solution_html"]);

/** Bitta taklif: farq, izohlar, muharrir uchun qabul/rad tugmalari, muallif uchun qaytarib olish. */
export function SuggestionReview({ id }: { id: number }) {
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [reviewNote, setReviewNote] = useState("");
  const key = ["suggestion", id];
  const suggestion = useQuery({ queryKey: key, queryFn: () => client.get<One<EditSuggestion>>(`/suggestions/${id}`).then((r) => r.data) });
  const refresh = async (data?: EditSuggestion) => {
    if (data) queryClient.setQueryData(key, data);
    await queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const decide = useMutation({
    mutationFn: (action: "accept" | "reject") =>
      client.post<One<EditSuggestion>>(`/suggestions/${id}/${action}`, { review_note: reviewNote.trim() || null }).then((r) => r.data),
    onSuccess: refresh,
  });
  const withdraw = useMutation({
    mutationFn: () => client.del(`/suggestions/${id}`),
    onSuccess: async () => { await refresh(); router.push(paths.adminSuggestions()); },
  });

  if (suggestion.isPending) return <p className="text-muted">{t.admin.loading}</p>;
  if (!suggestion.data) return <Notice kind="error">{t.auth.generic}</Notice>;
  const x = suggestion.data;
  const typeLabel = isContentType(x.type) ? CONTENT_TYPES[x.type].label : x.type;
  const canDecide = isApprover(me.data) && x.status === "pending" && x.target !== null;
  const isMine = me.data?.id === x.user?.id && x.status === "pending";
  const error = [decide.error, withdraw.error].find((e) => e instanceof AdminApiError) as AdminApiError | undefined;

  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <div>
        <Link href={paths.adminSuggestions()} className="text-sm">{s.back}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold">{x.target?.title ?? s.deleted}</h1>
          <SuggestionStatus status={x.status} />
        </div>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
          <span>{typeLabel}</span>
          <span>{x.user?.name ?? "—"}</span>
          <span>{formatDate(x.created_at)}</span>
          {x.target?.path && <a href={x.target.path} target="_blank" rel="noreferrer">{s.openOnSite}</a>}
        </p>
      </div>

      {x.note && (
        <Card sx={{ borderLeft: 4, borderLeftColor: "primary.main" }}><CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{s.noteFrom}</Typography>
          <Typography sx={{ mt: 0.5 }}>{x.note}</Typography>
        </CardContent></Card>
      )}
      {x.stale && x.status === "pending" && <Notice kind="info">{s.stale}</Notice>}
      {error && <Notice kind="error">{error.field("id") ?? error.message}</Notice>}

      {x.fields.map((field) => (
        <FieldDiff key={field} label={t.admin.fields[field as keyof typeof t.admin.fields] as string ?? field}
          before={x.base?.[field] ?? null} after={x.proposed?.[field] ?? null} html={HTML_FIELDS.has(field)} />
      ))}

      {x.status !== "pending" && (
        <Alert severity={x.status === "accepted" ? "success" : "info"}>
          {x.reviewer && <>{s.reviewedBy(x.reviewer.name)} — {formatDate(x.reviewed_at)}</>}
          {x.review_note && <Box sx={{ mt: 0.5 }}><b>{s.reviewNoteShown}:</b> {x.review_note}</Box>}
        </Alert>
      )}

      {canDecide && (
        <Card><CardContent>
          <Stack spacing={2}>
            <TextField id="review-note" label={s.reviewNote} multiline minRows={2} value={reviewNote} onChange={(e) => setReviewNote(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }} />
            <Stack direction="row" spacing={1.5}>
              <Button variant="contained" color="success" disabled={decide.isPending} onClick={() => decide.mutate("accept")}>{s.accept}</Button>
              <Button variant="outlined" color="inherit" disabled={decide.isPending} onClick={() => decide.mutate("reject")}>{s.reject}</Button>
            </Stack>
          </Stack>
        </CardContent></Card>
      )}
      {isMine && !canDecide && (
        <Box>
          <Button variant="outlined" color="inherit" disabled={withdraw.isPending}
            onClick={() => window.confirm(s.confirmWithdraw) && withdraw.mutate()}>{s.withdraw}</Button>
        </Box>
      )}
    </section>
  );
}
