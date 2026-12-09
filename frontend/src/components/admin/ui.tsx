"use client";

import CloseOutlined from "@mui/icons-material/CloseOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { t } from "@/lib/i18n/kaa";
import type { ContentStatus, Meta } from "@/lib/admin/types";

/** Eski Tailwind tugma klasslari — MUI'ga o'tmagan joylar uchun (bir xil ko'rinishda). */
export const btn = {
  primary: "inline-flex h-9 items-center justify-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50",
  secondary: "inline-flex h-9 items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-accent disabled:opacity-50",
  danger: "inline-flex h-9 items-center justify-center gap-2 rounded-[10px] border border-[#e3c4c0] bg-white px-4 text-sm font-semibold text-[#8a3a33] hover:bg-[#f9eeec] disabled:opacity-50",
  small: "inline-flex h-8 items-center rounded-lg border border-line bg-white px-2.5 text-[0.8125rem] hover:border-accent disabled:opacity-40",
};

export const inputClass = "h-10 w-full rounded-[10px] border border-line bg-white px-3 text-[0.9375rem] outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft";
export const textareaClass = "w-full rounded-[10px] border border-line bg-white px-3 py-2 text-[0.9375rem] outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft";

/** Maxsus boshqaruv elementlari (muharrir, rasm tanlash va h.k.) uchun yorliq + xato/izoh. */
export function Labeled({ label, htmlFor, error, hint, children }: { label: string; htmlFor?: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <Stack spacing={0.75}>
      <Typography component="label" htmlFor={htmlFor} variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
      {children}
      {error ? <Typography variant="body2" color="error">{error}</Typography>
        : hint ? <Typography variant="caption" color="text.secondary">{hint}</Typography> : null}
    </Stack>
  );
}

const STATUS_COLOR: Record<ContentStatus, "default" | "warning" | "success"> = { draft: "default", in_review: "warning", published: "success" };

export function StatusBadge({ status }: { status: ContentStatus }) {
  return <Chip size="small" variant={status === "draft" ? "outlined" : "filled"} color={STATUS_COLOR[status]} label={t.admin.status[status]} />;
}

export function Pager({ meta, onPage }: { meta: Meta | undefined; onPage: (page: number) => void }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <Box sx={{ mt: 2.5, display: "flex", justifyContent: "center" }}>
      <Pagination count={meta.last_page} page={meta.current_page} onChange={(_, page) => onPage(page)} color="primary" shape="rounded"
        getItemAriaLabel={(type, page) => (type === "page" ? String(page) : type === "next" ? t.admin.content.next : type === "previous" ? t.admin.content.prev : type)} />
    </Box>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth scroll="body" aria-label={title}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
        {title}
        <IconButton onClick={onClose} aria-label={t.admin.media.close} edge="end"><CloseOutlined /></IconButton>
      </DialogTitle>
      <DialogContent dividers>{children}</DialogContent>
    </Dialog>
  );
}

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "success"; children: React.ReactNode }) {
  return <Alert severity={kind} role={kind === "error" ? "alert" : "status"}>{children}</Alert>;
}

/** Sahifa sarlavhasi: nom, qisqa izoh va o'ng tomonda amallar. */
export function PageHeader({ title, lead, actions }: { title: string; lead?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <Box sx={{ mb: 3, display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 2 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h5" component="h1">{title}</Typography>
        {lead && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{lead}</Typography>}
      </Box>
      {actions && <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap" }}>{actions}</Stack>}
    </Box>
  );
}

export const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString("uz-UZ", { dateStyle: "short", timeStyle: "short" }) : "—");
