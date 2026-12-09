"use client";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Link from "@mui/material/Link";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { formatDate, PageHeader, Pager } from "@/components/admin/ui";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { isApprover, useMe } from "@/lib/admin/hooks";
import { query } from "@/lib/admin/queries";
import type { EditSuggestion, Page, SuggestionStatus as Status } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { SuggestionStatus } from "./SuggestionStatus";

const s = t.admin.suggestions;
const TABS: Status[] = ["pending", "accepted", "rejected"];

/** Takliflar ro'yxati: muharrir — hammasi, volontyor — o'zinikilar (backend shunday qaytaradi). */
export function SuggestionsList() {
  const { client } = useAdmin();
  const me = useMe();
  const [status, setStatus] = useState<Status>("pending");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["suggestions", status, page],
    queryFn: () => client.get<Page<EditSuggestion>>(`/suggestions${query({ status, page: page > 1 ? page : undefined })}`),
    placeholderData: keepPreviousData,
  });
  const rows = list.data?.data ?? [];

  return (
    <section>
      <PageHeader title={s.title} lead={isApprover(me.data) ? s.lead : s.mineLead} />
      <Card>
        <Tabs value={status} onChange={(_, tab: Status) => { setStatus(tab); setPage(1); }} sx={{ px: 1, borderBottom: 1, borderColor: "divider" }}>
          {TABS.map((tab) => <Tab key={tab} value={tab} label={s.tabs[tab]} />)}
        </Tabs>
        {list.isPending ? <Typography color="text.secondary" sx={{ p: 2.5 }}>{t.admin.loading}</Typography>
          : rows.length === 0 ? <Typography color="text.secondary" sx={{ p: 2.5 }}>{s.empty}</Typography> : (
            <TableContainer>
              <Table size="small" sx={{ minWidth: 720 }}>
                <TableHead><TableRow><TableCell>{s.material}</TableCell><TableCell>{s.changed}</TableCell><TableCell>{s.user}</TableCell><TableCell>{s.date}</TableCell><TableCell /></TableRow></TableHead>
                <TableBody>
                  {rows.map((x) => (
                    <TableRow key={x.id} hover>
                      <TableCell>
                        <Link component={NextLink} href={paths.adminSuggestion(x.id)} sx={{ fontWeight: 600 }}>{x.target?.title ?? s.deleted}</Link>
                        <Typography variant="caption" color="text.secondary" component="p">{isContentType(x.type) ? CONTENT_TYPES[x.type].label : x.type}</Typography>
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>{x.fields.map((f) => (t.admin.fields[f as keyof typeof t.admin.fields] as string) ?? f).join(", ")}</TableCell>
                      <TableCell>{x.user?.name ?? "—"}</TableCell>
                      <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{formatDate(x.created_at)}</TableCell>
                      <TableCell><SuggestionStatus status={x.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        <Box sx={{ pb: 2 }}><Pager meta={list.data?.meta} onPage={setPage} /></Box>
      </Card>
    </section>
  );
}
