"use client";

import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { useMediaPage } from "@/lib/admin/queries";
import type { MediaItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";
import { Modal, Notice, Pager } from "../ui";

/** Media kutubxonasi: yuklash va tanlash (muharrirdagi rasm, muqova, avatar uchun). */
export function MediaPicker({ onPick, onClose }: { onPick: (media: MediaItem) => void; onClose: () => void }) {
  const [page, setPage] = useState(1);
  const media = useMediaPage(page);

  return (
    <Modal title={t.admin.media.title} onClose={onClose}>
      <MediaUpload onUploaded={(m) => { setPage(1); onPick(m); }} />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {media.data?.data.map((m) => (
          <button key={m.id} type="button" onClick={() => onPick(m)} className="overflow-hidden rounded-lg border border-line text-left hover:border-accent">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin oldindan ko'rish */}
            <img src={m.url} alt="" className="aspect-video w-full bg-surface object-cover" loading="lazy" />
            <span className="block truncate px-2 py-1 text-xs text-muted">{m.original_name}</span>
          </button>
        ))}
      </div>
      <Pager meta={media.data?.meta} onPage={setPage} />
    </Modal>
  );
}

export function MediaUpload({ onUploaded }: { onUploaded?: (media: MediaItem) => void }) {
  const { client } = useAdmin();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const result = await client.upload<{ data: MediaItem }>("/media", form);
      await queryClient.invalidateQueries({ queryKey: ["media"] });
      onUploaded?.(result.data);
    } catch (e) {
      setError(e instanceof AdminApiError ? (e.field("file") ?? e.message) : t.auth.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack spacing={1} sx={{ alignItems: "flex-start" }}>
      <Button component="label" variant="contained" startIcon={<CloudUploadOutlined />} disabled={busy}>
        {busy ? t.admin.media.uploading : t.admin.media.upload}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={busy}
          onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) upload(file); }} />
      </Button>
      <Typography variant="caption" color="text.secondary">{t.admin.media.hint}</Typography>
      {error && <Notice kind="error">{error}</Notice>}
    </Stack>
  );
}
