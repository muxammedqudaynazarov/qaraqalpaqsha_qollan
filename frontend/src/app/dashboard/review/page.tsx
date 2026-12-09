"use client";

import Card from "@mui/material/Card";
import Link from "@mui/material/Link";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useQueries } from "@tanstack/react-query";
import NextLink from "next/link";
import { useAdmin } from "@/components/admin/AdminProviders";
import { formatDate, PageHeader } from "@/components/admin/ui";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import type { ContentItem, Page } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const TYPES = Object.keys(CONTENT_TYPES) as ContentTypeKey[];
const r = t.admin.review;

/** Barcha turlardagi `in_review` kontent bitta ro'yxatda (eng eskisi birinchi). */
export default function ReviewPage() {
  const { client } = useAdmin();
  const results = useQueries({
    queries: TYPES.map((type) => ({
      queryKey: ["content", type, { status: "in_review", review: true }],
      queryFn: () => client.get<Page<ContentItem>>(`/content/${type}?status=in_review&per_page=50`),
    })),
  });

  const rows = results
    .flatMap((res, i) => (res.data?.data ?? []).map((item) => ({ type: TYPES[i], item })))
    .sort((a, b) => (a.item.updated_at ?? "").localeCompare(b.item.updated_at ?? ""));
  const loading = results.some((res) => res.isPending);

  return (
    <section>
      <PageHeader title={r.title} lead={r.lead} />
      {loading ? <Skeleton variant="rounded" height={160} /> : (
        <Card>
          {rows.length === 0 ? <Typography color="text.secondary" sx={{ p: 2.5 }}>{r.empty}</Typography> : (
            <TableContainer>
              <Table size="small" sx={{ minWidth: 640 }}>
                <TableHead><TableRow><TableCell>{r.type}</TableCell><TableCell>{t.admin.fields.title}</TableCell><TableCell>{r.author}</TableCell><TableCell>{t.admin.content.updated}</TableCell></TableRow></TableHead>
                <TableBody>
                  {rows.map(({ type, item }) => (
                    <TableRow key={`${type}-${item.id}`} hover>
                      <TableCell sx={{ color: "text.secondary" }}>{CONTENT_TYPES[type].label}</TableCell>
                      <TableCell><Link component={NextLink} href={`/dashboard/content/${type}/${item.id}`} sx={{ fontWeight: 600 }}>{item.title}</Link></TableCell>
                      <TableCell>{item.author?.name ?? "—"}</TableCell>
                      <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{formatDate(item.updated_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}
    </section>
  );
}
