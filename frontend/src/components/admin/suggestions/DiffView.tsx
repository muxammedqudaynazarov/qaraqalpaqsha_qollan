import { htmlToText, wordDiff, type DiffPart } from "@/lib/diff";
import { t } from "@/lib/i18n/kaa";

/** So'zma-so'z farq: o'chirilgani — qizg'ish ustidan chizilgan, qo'shilgani — yashil tagiga chizilgan. */
export function DiffText({ parts }: { parts: DiffPart[] }) {
  return (
    <div className="whitespace-pre-wrap break-words rounded-lg border border-line bg-white p-4 text-[0.9375rem] leading-relaxed">
      {parts.map((p, i) =>
        p.removed ? <del key={i} className="rounded-sm bg-[#fbe4e4] text-[#8a1c1c]">{p.value}</del>
          : p.added ? <ins key={i} className="rounded-sm bg-[#dff2e6] text-[#14532d] no-underline">{p.value}</ins>
            : <span key={i}>{p.value}</span>,
      )}
    </div>
  );
}

/** Bitta maydon farqi; HTML maydonlarda o'qiladigan matn farqi va xohlasa HTML kod farqi. */
export function FieldDiff({ label, before, after, html }: { label: string; before: string | null; after: string | null; html: boolean }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-subtle">{label}</h3>
      <DiffText parts={html ? wordDiff(htmlToText(before), htmlToText(after)) : wordDiff(before ?? "", after ?? "")} />
      {html && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">{t.admin.suggestions.showHtml}</summary>
          <div className="mt-2 font-mono text-[0.8125rem]"><DiffText parts={wordDiff(before ?? "", after ?? "")} /></div>
        </details>
      )}
    </section>
  );
}
