import { t } from "@/lib/i18n/kaa";
import type { Role } from "@/lib/admin/types";

export type NavItem = { href: string; label: string };
export type NavGroup = { label: string; items: NavItem[] };

/** Admin menyusi rolga qarab (spec 5.3): tekshiruv va tuzilma — muharrir/admin, foydalanuvchilar va sozlamalar — admin. */
export function adminNav(role: Role): NavGroup[] {
  const reviewer = role === "admin" || role === "editor";
  const n = t.admin.nav;

  const groups: NavGroup[] = [
    { label: n.main, items: [
      { href: "/dashboard", label: n.dashboard },
      ...(reviewer ? [{ href: "/dashboard/review", label: n.review }] : []),
      { href: "/dashboard/suggestions", label: n.suggestions },
    ] },
    { label: n.content, items: [
      { href: "/dashboard/content/lessons", label: n.lessons },
      { href: "/dashboard/content/reference-entries", label: n.referenceEntries },
      { href: "/dashboard/content/articles", label: n.articles },
      { href: "/dashboard/content/recipes", label: n.recipes },
      { href: "/dashboard/content/tasks", label: n.tasks },
      { href: "/dashboard/content/pages", label: n.pages },
    ] },
    { label: n.library, items: [
      { href: "/dashboard/media", label: n.media },
      { href: "/dashboard/authors", label: n.authors },
    ] },
  ];

  if (reviewer) {
    groups.push({ label: n.structure, items: [
      { href: "/dashboard/structure/languages", label: n.languages },
      { href: "/dashboard/structure/courses", label: n.courses },
      { href: "/dashboard/structure/reference-groups", label: n.referenceGroups },
      { href: "/dashboard/structure/sql-datasets", label: n.sqlDatasets },
    ] });
  }

  groups.push({ label: n.system, items: [
    ...(role === "admin" ? [{ href: "/dashboard/users", label: n.users }, { href: "/dashboard/settings", label: n.settings }] : []),
    { href: "/dashboard/profile", label: n.profile },
  ] });

  return groups;
}
