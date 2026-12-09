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
      { href: "/admin", label: n.dashboard },
      ...(reviewer ? [{ href: "/admin/review", label: n.review }] : []),
      { href: "/admin/suggestions", label: n.suggestions },
    ] },
    { label: n.content, items: [
      { href: "/admin/content/lessons", label: n.lessons },
      { href: "/admin/content/reference-entries", label: n.referenceEntries },
      { href: "/admin/content/articles", label: n.articles },
      { href: "/admin/content/recipes", label: n.recipes },
      { href: "/admin/content/tasks", label: n.tasks },
      { href: "/admin/content/pages", label: n.pages },
    ] },
    { label: n.library, items: [
      { href: "/admin/media", label: n.media },
      { href: "/admin/authors", label: n.authors },
    ] },
  ];

  if (reviewer) {
    groups.push({ label: n.structure, items: [
      { href: "/admin/structure/languages", label: n.languages },
      { href: "/admin/structure/courses", label: n.courses },
      { href: "/admin/structure/reference-groups", label: n.referenceGroups },
      { href: "/admin/structure/sql-datasets", label: n.sqlDatasets },
    ] });
  }

  groups.push({ label: n.system, items: [
    ...(role === "admin" ? [{ href: "/admin/users", label: n.users }, { href: "/admin/settings", label: n.settings }] : []),
    { href: "/admin/profile", label: n.profile },
  ] });

  return groups;
}
