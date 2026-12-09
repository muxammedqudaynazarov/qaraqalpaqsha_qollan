import type { Metadata } from "next";
import { AdminProviders } from "@/components/admin/AdminProviders";
import { AdminShell } from "@/components/admin/AdminShell";
import { publicApiUrl } from "@/lib/admin/env";
import { t } from "@/lib/i18n/kaa";
import "./admin.css";

export const metadata: Metadata = { title: t.admin.title, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders apiUrl={publicApiUrl()}>
      <AdminShell>{children}</AdminShell>
    </AdminProviders>
  );
}
