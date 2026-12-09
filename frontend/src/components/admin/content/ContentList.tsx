"use client";

import AddOutlined from "@mui/icons-material/AddOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useState } from "react";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import { isReviewer, useMe } from "@/lib/admin/hooks";
import { query, useStructure } from "@/lib/admin/queries";
import type { ContentItem, ContentStatus, Page } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { formatDate, PageHeader, Pager, StatusBadge } from "../ui";

const c = t.admin.content;
const nativeSelect = { select: { native: true }, inputLabel: { shrink: true } } as const;

export function ContentList({ type, initialStatus = "" }: { type: ContentTypeKey; initialStatus?: ContentStatus | "" }) {
  const { client } = useAdmin();
  const me = useMe();
  const languages = useStructure("languages");
  const [filters, setFilters] = useState({ status: initialStatus as string, language: "", q: "", mine: false, page: 1 });
  const set = (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, page: 1, ...patch }));

  const list = useQuery({
    queryKey: ["content", type, filters],
    queryFn: () => client.get<Page<ContentItem>>(`/content/${type}${query({ ...filters, mine: filters.mine ? 1 : undefined })}`),
    placeholderData: keepPreviousData,
  });

  return (
    <section>
      <PageHeader title={CONTENT_TYPES[type].label}
        actions={<Button component={NextLink} href={`/dashboard/content/${type}/new`} variant="contained" startIcon={<AddOutlined />}>{t.admin.create}</Button>} />
      <Card>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ p: 2, alignItems: { sm: "center" } }}>
          <TextField label={t.admin.search} value={filters.q} onChange={(e) => set({ q: e.target.value })} sx={{ maxWidth: { sm: 300 } }} />
          <TextField select label={c.status} value={filters.status} onChange={(e) => set({ status: e.target.value })} slotProps={nativeSelect} sx={{ maxWidth: { sm: 190 } }}>
            <option value="">{t.admin.all}</option>
            {Object.entries(t.admin.status).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </TextField>
          {type !== "pages" && (
            <TextField select label={t.admin.fields.language_id} value={filters.language} onChange={(e) => set({ language: e.target.value })} slotProps={nativeSelect} sx={{ maxWidth: { sm: 190 } }}>
              <option value="">{t.admin.all}</option>
              {languages.data?.map((l) => <option key={l.id} value={l.slug}>{String(l.name)}</option>)}
            </TextField>
          )}
          {isReviewer(me.data) && (
            <FormControlLabel control={<Checkbox checked={filters.mine} onChange={(e) => set({ mine: e.target.checked })} />} label={c.mine} sx={{ flexShrink: 0 }} />
          )}
        </Stack>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>{t.admin.fields.title}</TableCell>
                <TableCell>{c.status}</TableCell>
                {CONTENT_TYPES[type].hasAuthors && <TableCell>{c.authors}</TableCell>}
                <TableCell>{c.updated}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.data?.data.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Link component={NextLink} href={`/dashboard/content/${type}/${item.id}`} sx={{ fontWeight: 600 }}>
                      {item.parent ? `${item.parent.title} › ${item.title}` : item.title}
                    </Link>
                  </TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                  {CONTENT_TYPES[type].hasAuthors && <TableCell sx={{ color: "text.secondary" }}>{item.authors?.map((a) => a.name).join(", ") || "—"}</TableCell>}
                  <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{formatDate(item.updated_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {list.data?.data.length === 0 && <Typography color="text.secondary" sx={{ p: 2 }}>{t.admin.empty}</Typography>}
        <Box sx={{ pb: 2 }}><Pager meta={list.data?.meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} /></Box>
      </Card>
    </section>
  );
}
