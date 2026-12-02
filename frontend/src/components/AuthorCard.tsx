import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { AuthorSummary } from "@/lib/types";
import { AuthorAvatar } from "./AuthorAvatar";

export function AuthorCard({ author }: { author: AuthorSummary }) {
  return (
    <Link href={paths.author(author.slug)} className="flex items-center gap-3 rounded-xl border border-line p-3 text-ink no-underline hover:border-accent">
      <AuthorAvatar name={author.name} url={author.avatar_url} size={44} />
      <span className="min-w-0">
        <span className="block font-semibold">{author.name}</span>
        {author.bio && <span className="block truncate text-sm text-muted">{author.bio}</span>}
        <span className="block text-xs text-subtle">{t.authors.materials(author.published_count)}</span>
      </span>
    </Link>
  );
}
