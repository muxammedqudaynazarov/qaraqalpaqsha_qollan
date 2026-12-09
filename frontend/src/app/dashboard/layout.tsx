import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { AdminProviders } from "@/components/admin/AdminProviders";
import { AdminShell } from "@/components/admin/AdminShell";
import { MuiRoot } from "@/components/admin/MuiRoot";
import { publicApiUrl } from "@/lib/admin/env";
import { t } from "@/lib/i18n/kaa";
import "./admin.css";

export const metadata: Metadata = { title: t.admin.title, robots: { index: false, follow: false } };

/** Panel: Material UI (uslublar `@layer mui` ichida — globals.css'dagi qatlam tartibi). */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: "mui", enableCssLayer: true }}>
      <MuiRoot>
        <AdminProviders apiUrl={publicApiUrl()}>
          <AdminShell>{children}</AdminShell>
        </AdminProviders>
      </MuiRoot>
    </AppRouterCacheProvider>
  );
}
