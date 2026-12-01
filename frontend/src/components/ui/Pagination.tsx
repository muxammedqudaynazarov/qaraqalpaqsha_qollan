import Link from "next/link";
import { t } from "@/lib/i18n/kaa";

export function Pagination({ page, lastPage, hrefFor }: { page: number; lastPage: number; hrefFor: (n: number) => string }) {
  if (lastPage <= 1) return null;
  const link = "inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-semibold text-ink no-underline hover:border-accent hover:text-accent";

  return (
    <nav aria-label={t.pagination.label} className="mt-8 flex flex-wrap items-center gap-3">
      {page > 1 && <Link className={link} href={hrefFor(page - 1)}>{t.pagination.prev}</Link>}
      <span className="text-sm text-subtle">{t.pagination.page(page)} / {lastPage}</span>
      {page < lastPage && <Link className={link} href={hrefFor(page + 1)}>{t.pagination.next}</Link>}
    </nav>
  );
}
