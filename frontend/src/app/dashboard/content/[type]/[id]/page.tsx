"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminProviders";
import { ContentForm } from "@/components/admin/content/ContentForm";
import { Notice } from "@/components/admin/ui";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import type { ContentItem, One } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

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
  if (item.isPending) return <p className="text-muted">{t.admin.loading}</p>;
  if (item.isError) return <Notice kind="error">{item.error.message}</Notice>;

  return (
    <section>
      <p className="mb-2 text-sm"><Link href={`/dashboard/content/${type}`}>← {CONTENT_TYPES[type].label}</Link></p>
      <ContentForm key={item.data.id} type={type} item={item.data} />
    </section>
  );
}
