"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useState } from "react";
import { AdminApiError, createAdminClient, type AdminClient } from "@/lib/admin/client";

type AdminContext = { client: AdminClient; apiUrl: string };
const Ctx = createContext<AdminContext | null>(null);

/** `client` — testlar uchun (soxta klient); odatda `apiUrl` dan yaratiladi. */
export function AdminProviders({ apiUrl, client, children }: { apiUrl: string; client?: AdminClient; children: React.ReactNode }) {
  const [value] = useState<AdminContext>(() => ({ client: client ?? createAdminClient(apiUrl), apiUrl }));
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        refetchOnWindowFocus: false,
        retry: (count, error) => !(error instanceof AdminApiError && error.status >= 400 && error.status < 500) && count < 2,
      },
    },
  }));

  return (
    <Ctx.Provider value={value}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Ctx.Provider>
  );
}

export function useAdmin(): AdminContext {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAdmin outside AdminProviders");
  return value;
}
