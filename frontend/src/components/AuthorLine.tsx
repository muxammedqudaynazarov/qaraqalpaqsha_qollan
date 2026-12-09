import Link from "next/link";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { AuthorRef } from "@/lib/types";
import { AuthorAvatar } from "./AuthorAvatar";

/** Kontent sarlavhasi ostidagi mualliflar qatori. */
export function AuthorLine({ authors, compact = false }: { authors: AuthorRef[] | undefined; compact?: boolean }) {
  if (!authors?.length) return null;

  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
      {!compact && <span className="text-subtle">{authors.length > 1 ? t.authors.byMany : t.authors.by}</span>}
      {authors.map((a) => (
        <Link key={a.slug} href={paths.author(a.slug)} className="inline-flex items-center gap-1.5 font-medium text-ink no-underline hover:text-accent">
          <AuthorAvatar name={a.name} url={a.avatar_url} size={compact ? 20 : 28} />
          {displayName(a.name)}
        </Link>
      ))}
    </p>
  );
}
