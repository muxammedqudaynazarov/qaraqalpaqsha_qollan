import Link from "next/link";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import type { AuthorSummary } from "@/lib/types";
import { AuthorAvatar } from "./AuthorAvatar";

export function AuthorCard({ author }: { author: AuthorSummary }) {
  return (
    <Link href={paths.author(author.slug)} className="group -m-2 flex items-center gap-4 rounded-xl p-2 text-ink no-underline hover:bg-surface">
      <AuthorAvatar name={author.name} url={author.avatar_url} size={52} />
      <span className="min-w-0">
        <span className="block font-semibold leading-snug group-hover:text-accent">{displayName(author.name)}</span>
        {(author.headline || author.bio) && <span className="mt-0.5 block truncate text-sm text-muted">{author.headline || author.bio}</span>}
        <span className="mt-0.5 block text-sm text-subtle">{t.authors.materials(author.published_count)}</span>
      </span>
    </Link>
  );
}
