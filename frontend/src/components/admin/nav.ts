import { t } from "@/lib/i18n/kaa";
import type { Role } from "@/lib/admin/types";

/** Menyu belgisi (AdminShell'da MUI ikonkasiga aylantiriladi). */
export type NavIcon =
  | "dashboard" | "review" | "suggestions" | "lessons" | "reference" | "news" | "recipes" | "tasks" | "pages"
  | "media" | "authors" | "languages" | "courses" | "groups" | "sql" | "users" | "settings" | "profile";
export type NavItem = { href: string; label: string; icon: NavIcon };
export type NavGroup = { label: string; items: NavItem[] };

/** Panel menyusi rolga qarab: tuzilma — muharrir/admin; tekshiruv, foydalanuvchilar va sozlamalar — faqat admin. */
export function adminNav(role: Role): NavGroup[] {
  const reviewer = role === "admin" || role === "editor";
  const approver = role === "admin";
  const n = t.admin.nav;

  const groups: NavGroup[] = [
    { label: n.main, items: [
      { href: "/dashboard", label: n.dashboard, icon: "dashboard" },
      ...(approver ? [{ href: "/dashboard/review", label: n.review, icon: "review" } as NavItem] : []),
      { href: "/dashboard/suggestions", label: n.suggestions, icon: "suggestions" },
    ] },
    { label: n.content, items: [
      { href: "/dashboard/content/lessons", label: n.lessons, icon: "lessons" },
      { href: "/dashboard/content/reference-entries", label: n.referenceEntries, icon: "reference" },
      { href: "/dashboard/content/articles", label: n.articles, icon: "news" },
      { href: "/dashboard/content/recipes", label: n.recipes, icon: "recipes" },
      { href: "/dashboard/content/tasks", label: n.tasks, icon: "tasks" },
      { href: "/dashboard/content/pages", label: n.pages, icon: "pages" },
    ] },
    { label: n.library, items: [
      { href: "/dashboard/media", label: n.media, icon: "media" },
      { href: "/dashboard/authors", label: n.authors, icon: "authors" },
    ] },
  ];

  if (reviewer) {
    groups.push({ label: n.structure, items: [
      { href: "/dashboard/structure/languages", label: n.languages, icon: "languages" },
      { href: "/dashboard/structure/courses", label: n.courses, icon: "courses" },
      { href: "/dashboard/structure/reference-groups", label: n.referenceGroups, icon: "groups" },
      { href: "/dashboard/structure/sql-datasets", label: n.sqlDatasets, icon: "sql" },
    ] });
  }

  groups.push({ label: n.system, items: [
    ...(role === "admin" ? [{ href: "/dashboard/users", label: n.users, icon: "users" } as NavItem, { href: "/dashboard/settings", label: n.settings, icon: "settings" } as NavItem] : []),
    { href: "/dashboard/profile", label: n.profile, icon: "profile" },
  ] });

  return groups;
}
