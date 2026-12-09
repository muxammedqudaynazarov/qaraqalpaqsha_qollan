"use client";

import Breadcrumbs from "@mui/material/Breadcrumbs";
import MuiLink from "@mui/material/Link";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminProviders";
import { ContentForm } from "@/components/admin/content/ContentForm";
import { Notice } from "@/components/admin/ui";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import type { ContentItem, One } from "@/lib/admin/types";

export default function EditContentPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const { client } = useAdmin();
  const valid = isContentType(type) && /^\d+$/.test(id);
  const item = useQuery({
    queryKey: ["content", type, "item", id],
    queryFn: () => client.get<One<ContentItem>>(`/content/${type}/${id}`).then((r) => r.data),
    enabled: valid,
    staleTime: 0,
  });

  if (!valid) notFound();
  if (item.isPending) return <Skeleton variant="rounded" height={320} sx={{ maxWidth: 1000 }} />;
  if (item.isError) return <Notice kind="error">{item.error.message}</Notice>;

  return (
    <section>
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink component={Link} href={`/dashboard/content/${type}`} underline="hover" color="inherit">{CONTENT_TYPES[type].label}</MuiLink>
        <Typography color="text.primary" noWrap sx={{ maxWidth: 480 }}>{item.data.title}</Typography>
      </Breadcrumbs>
      <ContentForm key={item.data.id} type={type} item={item.data} />
    </section>
  );
}
