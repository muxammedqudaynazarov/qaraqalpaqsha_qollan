"use client";

import ArticleOutlined from "@mui/icons-material/ArticleOutlined";
import EditNoteOutlined from "@mui/icons-material/EditNoteOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import RateReviewOutlined from "@mui/icons-material/RateReviewOutlined";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useAdmin } from "@/components/admin/AdminProviders";
import { PANEL } from "@/components/admin/theme";
import { PageHeader } from "@/components/admin/ui";
import { CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/contentTypes";
import { isApprover, useMe } from "@/lib/admin/hooks";
import type { Dashboard, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const sum = (x: Record<string, number>) => Object.values(x).reduce((a, b) => a + b, 0);

export default function DashboardPage() {
  const { client } = useAdmin();
  const me = useMe();
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: () => client.get<One<Dashboard>>("/dashboard").then((r) => r.data) });
  const d = dashboard.data;
  const approver = isApprover(me.data);

  return (
    <section>
      <PageHeader title={t.admin.dashboard.title(me.data?.name ?? "")} />
      {!d ? <Skeleton variant="rounded" height={120} /> : (
        <>
          <Grid container spacing={2.5}>
            <Stat icon={EditNoteOutlined} label={t.admin.dashboard.myDrafts} value={d.my_drafts} href="/dashboard/content/articles" />
            {approver && <Stat icon={FactCheckOutlined} label={t.admin.dashboard.inReview} value={sum(d.in_review)} href="/dashboard/review" tone="warning" />}
            <Stat icon={ArticleOutlined} label={t.admin.dashboard.published} value={sum(d.published)} tone="success" />
            {(d.pending_suggestions > 0 || approver) && <Stat icon={RateReviewOutlined} label={t.admin.dashboard.pendingSuggestions} value={d.pending_suggestions} href="/dashboard/suggestions" tone="info" />}
          </Grid>
          <Card sx={{ mt: 3, maxWidth: 720 }}>
            <CardContent sx={{ pb: 0 }}><Typography variant="h6" component="h2">{t.admin.dashboard.byType}</Typography></CardContent>
            <Table size="small" sx={{ mt: 1 }}>
              <TableHead><TableRow><TableCell>{t.admin.dashboard.type}</TableCell><TableCell align="right">{t.admin.status.in_review}</TableCell><TableCell align="right">{t.admin.status.published}</TableCell></TableRow></TableHead>
              <TableBody>
                {(Object.keys(CONTENT_TYPES) as ContentTypeKey[]).map((key) => (
                  <TableRow key={key} hover>
                    <TableCell><Link component={NextLink} href={`/dashboard/content/${key}`} sx={{ fontWeight: 600 }}>{CONTENT_TYPES[key].label}</Link></TableCell>
                    <TableCell align="right">{d.in_review[key] ?? 0}</TableCell>
                    <TableCell align="right">{d.published[key] ?? 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </section>
  );
}

const TONES = {
  accent: { bg: PANEL.accentSoft, fg: PANEL.accentDark },
  warning: { bg: "#fdf3dc", fg: "#7a5a12" },
  success: { bg: "#e7f4ec", fg: "#2e6b45" },
  info: { bg: "#eceff7", fg: "#3d4a7a" },
};

/** AdminLTE "small box" ga o'xshash ko'rsatkich: ikonka, katta son, nom. */
function Stat({ icon: Icon, label, value, href, tone = "accent" }: { icon: typeof ArticleOutlined; label: string; value: number; href?: string; tone?: keyof typeof TONES }) {
  const body = (
    <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Box sx={{ display: "grid", placeItems: "center", width: 48, height: 48, borderRadius: 3, bgcolor: TONES[tone].bg, color: TONES[tone].fg }}><Icon /></Box>
      <Box>
        <Typography variant="h4" component="p" sx={{ lineHeight: 1.1 }}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </CardContent>
  );
  return (
    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
      <Card sx={{ height: "100%" }}>{href ? <CardActionArea component={NextLink} href={href} sx={{ height: "100%" }}>{body}</CardActionArea> : body}</Card>
    </Grid>
  );
}
