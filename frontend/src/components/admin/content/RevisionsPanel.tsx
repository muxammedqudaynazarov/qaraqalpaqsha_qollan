"use client";

import ExpandMoreOutlined from "@mui/icons-material/ExpandMoreOutlined";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";

import { useQuery } from "@tanstack/react-query";
import type { Revision } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { formatDate } from "../ui";

/** Versiyalar tarixi; muharrir/admin istalganini tiklaydi. */
export function RevisionsPanel({ type, id, canRestore, onRestore }: { type: string; id: number; canRestore: boolean; onRestore: (revisionId: number) => void }) {
  const { client } = useAdmin();
  const revisions = useQuery({
    queryKey: ["revisions", type, id],
    queryFn: () => client.get<{ data: Revision[] }>(`/content/${type}/${id}/revisions`).then((r) => r.data),
  });

  return (
    <Accordion variant="outlined" disableGutters sx={{ borderRadius: 2, "&:before": { display: "none" } }}>
      <AccordionSummary expandIcon={<ExpandMoreOutlined />}><Typography sx={{ fontWeight: 600 }}>{t.admin.content.revisions}</Typography></AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        {revisions.data?.length === 0 && <Typography variant="body2" color="text.secondary">{t.admin.content.noRevisions}</Typography>}
        <List dense disablePadding>
          {revisions.data?.map((r) => (
            <ListItem key={r.id} disableGutters
              secondaryAction={canRestore && <Button size="small" onClick={() => window.confirm(t.admin.content.restore + "?") && onRestore(r.id)}>{t.admin.content.restore}</Button>}>
              <ListItemText primary={typeof r.snapshot?.title === "string" ? `«${r.snapshot.title}»` : "—"}
                secondary={`${formatDate(r.created_at)} — ${r.user?.name ?? "—"}`} />
            </ListItem>
          ))}
        </List>
      </AccordionDetails>
    </Accordion>
  );
}
