"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { useAdmin } from "./AdminProviders";
import { adminNav } from "./nav";

/** Admin qobig'i: kirish tekshiruvi, chap menyu, foydalanuvchi va "Shıǵıw". */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const unauthenticated = me.error instanceof AdminApiError && (me.error.status === 401 || me.error.status === 403);
  const mustChange = me.data?.must_change_password && pathname !== "/dashboard/password";

  useEffect(() => {
    // 403 — hisob bloklangan (EnsureStaffIsActive): login sahifasi sababini ko'rsatadi.
    if (unauthenticated) router.replace((me.error as AdminApiError).status === 403 ? `${paths.login()}?error=banned` : `${paths.login()}?next=${encodeURIComponent(pathname)}`);
    else if (mustChange) router.replace("/dashboard/password");
  }, [unauthenticated, mustChange, router, me.error, pathname]);

  if (me.isPending || unauthenticated || mustChange) {
    return <p className="p-10 text-muted">{t.admin.loading}</p>;
  }
  if (me.isError || !me.data) {
    return <p role="alert" className="p-10 text-[#7d2f28]">{me.error?.message ?? t.auth.generic}</p>;
  }

  const user = me.data;

  async function logout() {
    await client.post("/logout").catch(() => null);
    queryClient.clear();
    router.replace(paths.login());
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-line bg-surface md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/dashboard" className="text-lg font-extrabold tracking-tight text-ink no-underline">{t.site.name}</Link>
          <Link href="/" className="text-xs text-subtle">{t.admin.backToSite}</Link>
        </div>
        <nav aria-label={t.admin.title} className="flex flex-wrap gap-x-6 px-3 pb-4 md:block">
          {adminNav(user.role).map((group) => (
            <div key={group.label} className="mb-3">
              <p className="px-2 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-subtle">{group.label}</p>
              {group.items.map((item) => {
                const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                    className={`block rounded-lg px-2 py-1.5 text-[0.875rem] no-underline ${active ? "bg-accent-soft font-semibold text-accent-dark" : "text-ink hover:bg-white"}`}>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-4 border-b border-line px-6 py-3 text-sm">
          <span className="text-muted">{user.name} · {t.admin.roles[user.role]}</span>
          <button type="button" onClick={logout} className="rounded-lg border border-line px-3 py-1.5 font-medium hover:border-accent">{t.admin.logout}</button>
        </header>
        <main className="min-w-0 flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
