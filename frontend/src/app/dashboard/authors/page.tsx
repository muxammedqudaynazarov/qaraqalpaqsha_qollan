"use client";

import AddOutlined from "@mui/icons-material/AddOutlined";
import CallMergeOutlined from "@mui/icons-material/CallMergeOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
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
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { useAdmin } from "@/components/admin/AdminProviders";
import { AuthorEditor } from "@/components/admin/AuthorEditor";
import { AuthorForm, type AuthorValues } from "@/components/admin/AuthorForm";
import { MergeDialog } from "@/components/admin/MergeDialog";
import { Notice, PageHeader, Pager } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { isApprover, isReviewer, useMe } from "@/lib/admin/hooks";
import { query, useAuthorsSearch } from "@/lib/admin/queries";
import type { AuthorItem, One, Page } from "@/lib/admin/types";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

const a = t.admin.authorsPage;

export default function AuthorsPage() {
  const { client } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [merging, setMerging] = useState<AuthorItem | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const authors = useAuthorsSearch(q, page, 30);
  const reviewer = isReviewer(me.data);
  const admin = isApprover(me.data);
  // Bog'langan anketa — admin va egasi; tashqi avtor — muharrir ham.
  const canEdit = (author: AuthorItem) => admin || (reviewer && author.user_id === null) || author.user_id === me.data?.id;

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["authors"] });

  async function create(values: AuthorValues) {
    await client.post("/authors", values);
    await refresh();
    setEditing(null);
  }

  async function remove(author: AuthorItem) {
    setMessage(null);
    try {
      await client.del(`/authors/${author.id}`);
      await refresh();
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof AdminApiError ? e.message : t.auth.generic });
    }
  }

  const searchAuthors = (term: string) => client.get<Page<AuthorItem>>(`/authors${query({ q: term, per_page: 10 })}`)
    .then((r) => r.data.map((x) => ({ id: x.id, label: displayName(x.name), secondary: x.user_id ? a.linked : a.external })));

  if (editing === "new") {
    return (
      <section>
        <PageHeader title={`${a.title}: ${t.admin.create}`} />
        <Box sx={{ maxWidth: 1040 }}><AuthorForm author={null} withSlug={reviewer} onSubmit={create} onCancel={() => setEditing(null)} /></Box>
      </section>
    );
  }
  if (editing !== null) return <AuthorEditor id={editing} admin={admin} reviewer={reviewer} onClose={() => setEditing(null)} />;

  return (
    <section>
      <PageHeader title={a.title} lead={a.lead}
        actions={reviewer && <Button variant="contained" startIcon={<AddOutlined />} onClick={() => setEditing("new")}>{t.admin.create}</Button>} />
      <Card>
        <Box sx={{ p: 2 }}>
          <TextField label={t.admin.search} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} sx={{ maxWidth: 320 }} />
        </Box>
        {message && <Box sx={{ px: 2, pb: 2 }}><Notice kind={message.kind}>{message.text}</Notice></Box>}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow><TableCell>{a.name}</TableCell><TableCell>{a.kind}</TableCell><TableCell align="right">{t.admin.actions}</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {authors.data?.data.map((author) => (
                <TableRow key={author.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                      <AuthorAvatar name={author.name} url={author.avatar_url} size={36} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{displayName(author.name)}</Typography>
                        {(author.headline || author.bio) && <Typography variant="caption" color="text.secondary" noWrap component="p" sx={{ maxWidth: 420 }}>{author.headline || author.bio}</Typography>}
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" variant="outlined" color={author.user_id ? "primary" : "default"} label={author.user_id ? a.linked : a.external} />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title={a.openOnSite}>
                      <IconButton component={Link} href={paths.author(author.slug)} target="_blank" rel="noopener noreferrer" aria-label={a.openOnSite}>
                        <OpenInNewOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {canEdit(author) && <Tooltip title={t.admin.edit}><IconButton aria-label={`${t.admin.edit}: ${author.name}`} onClick={() => setEditing(author.id)}><EditOutlined fontSize="small" /></IconButton></Tooltip>}
                    {admin && <Tooltip title={t.admin.merge.action}><IconButton aria-label={`${t.admin.merge.action}: ${author.name}`} onClick={() => setMerging(author)}><CallMergeOutlined fontSize="small" /></IconButton></Tooltip>}
                    {reviewer && !author.user_id && (
                      <Tooltip title={t.admin.delete}>
                        <IconButton aria-label={`${t.admin.delete}: ${author.name}`} onClick={() => window.confirm(t.admin.confirmDelete) && remove(author)}><DeleteOutlineOutlined fontSize="small" /></IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ pb: 2 }}><Pager meta={authors.data?.meta} onPage={setPage} /></Box>
      </Card>

      {merging && (
        <MergeDialog title={t.admin.merge.authorTitle(displayName(merging.name))} lead={t.admin.merge.authorLead} targetLabel={t.admin.merge.targetAuthor}
          sourceId={merging.id} search={searchAuthors} onClose={() => setMerging(null)}
          onConfirm={async (into) => {
            const res = await client.post<One<AuthorItem>>(`/authors/${merging.id}/merge`, { into });
            setMessage({ kind: "success", text: t.admin.merge.done(displayName(res.data.name)) });
            await refresh();
          }} />
      )}
    </section>
  );
}
