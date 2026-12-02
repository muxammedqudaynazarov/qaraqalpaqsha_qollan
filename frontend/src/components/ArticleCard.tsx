import Link from "next/link";
import { paths } from "@/lib/paths";
import type { Article } from "@/lib/types";
import { AuthorLine } from "./AuthorLine";

/** Maqolalar ro'yxatidagi bitta blok (kartochka): teglar, sana, sarlavha, qisqacha mazmun, mualliflar. */
export function ArticleCard({ article: a, headingLevel = 2 }: { article: Article; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-5 transition-colors hover:border-accent sm:p-6">
      <div className="flex flex-wrap items-center gap-2.5 text-[0.8125rem] text-subtle">
        {a.languages.map((l) => <span key={l.slug} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono font-medium text-accent-dark">{l.name}</span>)}
        {a.published_at && <time dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("uz-UZ")}</time>}
      </div>
      <Heading className="text-xl font-bold leading-snug">
        <Link href={paths.article(a.slug)} className="text-ink no-underline hover:text-accent">{a.title}</Link>
      </Heading>
      {a.excerpt && <p className="leading-relaxed text-muted">{a.excerpt}</p>}
      {a.authors && a.authors.length > 0 && <div className="border-t border-line pt-3"><AuthorLine authors={a.authors} compact /></div>}
    </article>
  );
}
