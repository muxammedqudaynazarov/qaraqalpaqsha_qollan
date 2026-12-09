"use client";

import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { useState } from "react";
import type { ContentItem, Staff } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { StatusBadge } from "../ui";

const c = t.admin.content;
export type WorkflowAction = "submit" | "approve" | "reject" | "unpublish";

/** Holat va unga mos amallar (spec 5.3): draft → in_review → published. */
export function WorkflowBar({ item, user, busy, publicUrl, onAction, onDelete }: {
  item: ContentItem; user: Staff; busy: boolean; publicUrl: string | null;
  onAction: (action: WorkflowAction, note?: string) => void; onDelete: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const reviewer = user.role === "admin" || user.role === "editor";
  const approver = user.role === "admin";
  const own = item.author?.id === user.id;
  const canDelete = approver || (reviewer && item.status !== "published") || (own && item.status === "draft");

  return (
    <Card sx={{ bgcolor: "#fbfcfd" }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5, "&:last-child": { pb: 2 } }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
          <Typography variant="body2" color="text.secondary">{c.status}:</Typography>
          <StatusBadge status={item.status} />
          {item.status === "published" && publicUrl && (
            <Button size="small" href={publicUrl} target="_blank" rel="noopener noreferrer" endIcon={<OpenInNewOutlined fontSize="small" />}>{c.viewOnSite}</Button>
          )}
          <Box sx={{ flex: 1 }} />
          {item.status === "draft" && (own || reviewer) && (
            // Admin yuborsa — tekshiruvsiz darhol nashr (backend ham shunday).
            <Button variant="contained" disabled={busy} onClick={() => onAction("submit")}>{approver ? c.publishNow : c.submit}</Button>
          )}
          {item.status === "in_review" && approver && (
            <>
              <Button variant="contained" color="success" disabled={busy} onClick={() => onAction("approve")}>{c.approve}</Button>
              <Button variant="outlined" color="inherit" disabled={busy} onClick={() => setRejecting(!rejecting)}>{c.reject}</Button>
            </>
          )}
          {item.status === "published" && approver && <Button variant="outlined" color="inherit" disabled={busy} onClick={() => onAction("unpublish")}>{c.unpublish}</Button>}
          {canDelete && <Button color="error" disabled={busy} onClick={() => window.confirm(t.admin.confirmDelete) && onDelete()}>{t.admin.delete}</Button>}
        </Stack>
        {item.review_note && item.status === "draft" && <Alert severity="warning"><b>{c.reviewNote}:</b> {item.review_note}</Alert>}
        {rejecting && (
          <Stack spacing={1.5}>
            <TextField id="review-note" label={c.rejectNote} multiline minRows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            <Box>
              <Button variant="outlined" color="error" disabled={busy || note.trim() === ""}
                onClick={() => { onAction("reject", note.trim()); setRejecting(false); setNote(""); }}>{c.reject}</Button>
            </Box>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
