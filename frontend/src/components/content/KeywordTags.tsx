import Link from "next/link";
import { t } from "@/lib/i18n/kaa";

/** Material oxirida "Gilt sózler": admin kiritgan kalit so'zlar, sayt qidiruviga havola. */
export function KeywordTags({ keywords }: { keywords: string[] | undefined }) {
  if (!keywords?.length) return null;

  return (
    <div className="mt-10 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-semibold text-subtle">{t.keywords.title}:</span>
      {keywords.map((word) => (
        <Link key={word} href={`/search?q=${encodeURIComponent(word)}`}
          className="rounded-full border border-line bg-white px-3 py-1 text-muted no-underline hover:border-accent hover:text-accent">
          {word}
        </Link>
      ))}
    </div>
  );
}
