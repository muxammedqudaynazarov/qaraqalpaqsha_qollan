"use client";

import { UsersTable } from "@/components/admin/UsersTable";
import { Notice } from "@/components/admin/ui";
import { useMe } from "@/lib/admin/hooks";
import { t } from "@/lib/i18n/kaa";

export default function UsersPage() {
  const me = useMe();
  if (me.data?.role !== "admin") return <Notice>{t.admin.content.readOnly}</Notice>;
  return <UsersTable />;
}
