"use client";

import { notFound, useParams } from "next/navigation";
import { ContentForm } from "@/components/admin/content/ContentForm";
import { CONTENT_TYPES, isContentType } from "@/lib/admin/contentTypes";
import { t } from "@/lib/i18n/kaa";

export default function NewContentPage() {
  const { type } = useParams<{ type: string }>();
  if (!isContentType(type)) notFound();

  return (
    <section>
      <h1 className="mb-5 text-2xl font-extrabold">{t.admin.content.new(CONTENT_TYPES[type].label)}</h1>
      <ContentForm type={type} item={null} />
    </section>
  );
}
