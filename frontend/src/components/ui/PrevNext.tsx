import Link from "next/link";
import { t } from "@/lib/i18n/kaa";

type Item = { href: string; label: string; title: string } | null;

export function PrevNext({ prev, next, mono = false }: { prev: Item; next: Item; mono?: boolean }) {
  if (!prev && !next) return null;
  const box = "flex min-w-[220px] flex-1 flex-col gap-1 rounded-xl border border-line px-5 py-4 text-ink no-underline hover:border-accent";
  const title = `text-base font-semibold ${mono ? "font-mono font-medium" : ""}`;

  return (
    <nav aria-label={`${t.content.prev} / ${t.content.next}`} className="mt-10 flex flex-wrap gap-3">
      {prev ? (
        <Link href={prev.href} className={box}><span className="text-sm text-subtle">{prev.label}</span><span className={title}>{prev.title}</span></Link>
      ) : <span className="hidden flex-1 sm:block" />}
      {next && (
        <Link href={next.href} className={`${box} items-end text-right`}><span className="text-sm text-subtle">{next.label}</span><span className={title}>{next.title}</span></Link>
      )}
    </nav>
  );
}
