"use client";

import { useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/components/admin/AdminProviders";
import type { One, Staff } from "./types";

export function useMe() {
  const { client } = useAdmin();
  return useQuery({ queryKey: ["me"], queryFn: () => client.get<One<Staff>>("/me").then((r) => r.data) });
}

export const isReviewer = (user: Staff | undefined) => user?.role === "admin" || user?.role === "editor";
/** Tasdiqlash (tekshiruv, takliflar, nashrdan olish, tiklash) — faqat admin. */
export const isApprover = (user: Staff | undefined) => user?.role === "admin";
