"use client";

import { notFound, useParams } from "next/navigation";
import { ContentList } from "@/components/admin/content/ContentList";
import { isContentType } from "@/lib/admin/contentTypes";

export default function ContentListPage() {
  const { type } = useParams<{ type: string }>();
  if (!isContentType(type)) notFound();

  return <ContentList key={type} type={type} />;
}
