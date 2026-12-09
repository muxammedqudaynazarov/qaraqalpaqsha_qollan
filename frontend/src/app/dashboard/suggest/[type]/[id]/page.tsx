"use client";

import { notFound, useParams } from "next/navigation";
import { SuggestForm } from "@/components/admin/suggestions/SuggestForm";
import { isContentType } from "@/lib/admin/contentTypes";

export default function SuggestPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  if (!isContentType(type) || !/^\d+$/.test(id)) notFound();
  return <SuggestForm type={type} id={Number(id)} />;
}
