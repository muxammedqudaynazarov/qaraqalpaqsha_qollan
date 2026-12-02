"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/components/admin/AdminProviders";
import type { StructureSource } from "./contentTypes";
import type { AuthorItem, MediaItem, Page } from "./types";

export type StructureRow = { id: number; slug: string; name?: string; title?: string; language_id?: number; [key: string]: unknown };

/** Tillar, kurslar, ma'lumotnoma guruhlari, SQL datasetlar (`/api/admin/{kind}`). */
export function useStructure(kind: StructureSource | "sql-datasets") {
  const { client } = useAdmin();
  return useQuery({
    queryKey: ["structure", kind],
    queryFn: () => client.get<{ data: StructureRow[] }>(`/${kind}`).then((r) => r.data),
    staleTime: 60_000,
  });
}

export function query(params: Record<string, string | number | boolean | undefined | null>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false);
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : "";
}

export function useAuthorsSearch(q: string, page = 1, perPage = 10) {
  const { client } = useAdmin();
  return useQuery({
    queryKey: ["authors", "search", q, page, perPage],
    queryFn: () => client.get<Page<AuthorItem>>(`/authors${query({ q, page, per_page: perPage })}`),
    placeholderData: keepPreviousData,
  });
}

export function useMediaPage(page: number) {
  const { client } = useAdmin();
  return useQuery({
    queryKey: ["media", page],
    queryFn: () => client.get<Page<MediaItem>>(`/media${query({ page, per_page: 24 })}`),
    placeholderData: keepPreviousData,
  });
}

export const labelOf = (row: StructureRow) => String(row.name ?? row.title ?? row.slug);
