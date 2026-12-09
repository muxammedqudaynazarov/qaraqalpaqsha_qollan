"use client";

import { notFound, useParams } from "next/navigation";
import { PageHeader } from "@/components/admin/ui";
import { ContentForm } from "@/components/admin/content/ContentForm";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { t } from "@/lib/i18n/kaa";

export default function NewContentPage() {
  const { type } = useParams<{ type: string }>();
  if (!isContentType(type)) notFound();

  return (
    <section>
      <PageHeader title={t.admin.content.new(CONTENT_TYPES[type].label)} />
      <ContentForm type={type} item={null} />
    </section>
  );
}
