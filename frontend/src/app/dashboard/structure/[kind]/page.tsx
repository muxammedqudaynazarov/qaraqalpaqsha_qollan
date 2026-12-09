"use client";

import { notFound, useParams } from "next/navigation";
import { STRUCTURE_FIELDS, StructureManager, type StructureKind } from "@/components/admin/StructureManager";

export default function StructurePage() {
  const { kind } = useParams<{ kind: string }>();
  if (!(kind in STRUCTURE_FIELDS)) notFound();

  return <StructureManager key={kind} kind={kind as StructureKind} />;
}
