import Link from "next/link";
import { AuthorLine } from "@/components/AuthorLine";
import { paths } from "@/lib/paths";
import type { Article } from "@/lib/types";

/** Bosh sahifadagi jańalıq kartochkasi: muqova (bo'lsa), tillar, sana, sarlavha, qisqacha, mualliflar. */
export function NewsCard({ article: a }: { article: Article }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      {a.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element -- media serverdagi rasm, o'lchami noma'lum
        <img src={a.cover_url} alt="" loading="lazy" className="aspect-[16/9] w-full border-b border-line object-cover" />
      )}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[0.8125rem] text-subtle">
          {a.languages.map((l) => <span key={l.slug} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono font-medium text-accent-dark">{l.name}</span>)}
          {a.published_at && <time dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("uz-UZ")}</time>}
        </div>
        <h3 className="text-lg font-bold leading-snug">
          <Link href={paths.article(a.slug)} className="text-ink no-underline hover:text-accent">{a.title}</Link>
        </h3>
        {a.excerpt && <p className="line-clamp-3 text-[0.9375rem] leading-relaxed text-muted">{a.excerpt}</p>}
        {a.authors && a.authors.length > 0 && <div className="mt-auto pt-2"><AuthorLine authors={a.authors} compact /></div>}
      </div>
    </article>
  );
}
