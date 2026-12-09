"use client";

import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { MediaUpload } from "@/components/admin/editor/MediaPicker";
import { Notice, PageHeader, Pager } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { useMediaPage } from "@/lib/admin/queries";
import { t } from "@/lib/i18n/kaa";

export default function MediaPage() {
  const { client } = useAdmin();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const media = useMediaPage(page);

  async function remove(id: number) {
    setError(null);
    try {
      await client.del(`/media/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["media"] });
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : t.auth.generic);
    }
  }

  return (
    <section>
      <PageHeader title={t.admin.media.title} actions={<MediaUpload />} />
      {error && <Box sx={{ mb: 2 }}><Notice kind="error">{error}</Notice></Box>}
      <Grid container spacing={2}>
        {media.data?.data.map((m) => (
          <Grid key={m.id} size={{ xs: 6, sm: 4, lg: 3, xl: 2.4 }}>
            <Card sx={{ height: "100%" }}>
              <CardMedia component="img" image={m.url} alt="" loading="lazy" sx={{ aspectRatio: "16 / 9", bgcolor: "#f4f6f8", objectFit: "cover" }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.5, py: 0.75 }}>
                <Typography variant="caption" color="text.secondary" noWrap title={m.original_name} sx={{ flex: 1 }}>{m.original_name}</Typography>
                <Tooltip title={t.admin.delete}>
                  <IconButton size="small" aria-label={`${t.admin.delete}: ${m.original_name}`} onClick={() => window.confirm(t.admin.confirmDelete) && remove(m.id)}>
                    <DeleteOutlineOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
      {media.data?.data.length === 0 && <Typography color="text.secondary">{t.admin.empty}</Typography>}
      <Pager meta={media.data?.meta} onPage={setPage} />
    </section>
  );
}
