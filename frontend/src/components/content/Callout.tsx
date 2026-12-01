import type { ReactNode } from "react";
import { t } from "@/lib/i18n/kaa";

export type CalloutKind = "output" | "tip" | "note" | "task";

const STYLES: Record<CalloutKind, string> = {
  output: "border-[#1e2b3f] bg-[#08101c] text-[#cfe7d4] font-mono text-sm [&_pre]:whitespace-pre-wrap",
  tip: "border-[#bfe3dc] bg-[#eef8f6] text-[#1e3a38]",
  note: "border-line bg-surface text-[#334155]",
  task: "border-line bg-surface text-[#334155]",
};

const TITLES: Record<CalloutKind, string> = {
  output: t.content.output,
  tip: t.content.tip,
  note: t.content.note,
  task: t.content.task,
};

export function Callout({ kind, children }: { kind: CalloutKind; children: ReactNode }) {
  return (
    <aside className={`not-prose rounded-xl border px-5 py-4 ${STYLES[kind]}`}>
      <strong className={`mb-1 block text-xs font-bold uppercase tracking-wider ${kind === "output" ? "font-sans text-[#8c99ad]" : ""}`}>
        {TITLES[kind]}
      </strong>
      <div className="space-y-3">{children}</div>
    </aside>
  );
}
