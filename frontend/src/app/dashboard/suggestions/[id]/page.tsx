"use client";

import { notFound, useParams } from "next/navigation";
import { SuggestionReview } from "@/components/admin/suggestions/SuggestionReview";

export default function SuggestionPage() {
  const { id } = useParams<{ id: string }>();
  if (!/^\d+$/.test(id)) notFound();
  return <SuggestionReview id={Number(id)} />;
}
