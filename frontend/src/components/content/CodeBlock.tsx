import type { CodeBlockInfo } from "@/lib/content";
import { isBrowserLang, isServerLang } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";
import { CopyButton } from "./CopyButton";
import { PlayIcon, TryItButton } from "./TryItButton";

const LABELS: Record<string, string> = { cpp: "C++", csharp: "C#", javascript: "JavaScript", html: "HTML", css: "CSS", python: "Python", php: "PHP", sql: "SQL", c: "C", node: "Node.js", text: "Kod" };

/** Ranglangan kod bloki. `highlighted` — Shiki natijasi (kod ichidagi matn ekranlangan). */
export function CodeBlock({ info, highlighted }: { info: CodeBlockInfo; highlighted: string }) {
  const soon = info.language === "sql" && info.dataset ? t.content.runSql : info.runnable && isServerLang(info.language) ? t.content.runSoon : null;

  return (
    <div className="not-prose overflow-hidden rounded-xl border border-[#1e2b3f] bg-code">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-code-bar py-2 pl-4 pr-2.5">
        <span className="font-mono text-[0.8125rem] text-[#8c99ad]">{LABELS[info.language] ?? info.language}</span>
        <div className="flex flex-wrap gap-1.5">
          <CopyButton code={info.code} />
          {info.runnable && isBrowserLang(info.language) && (
            <TryItButton language={info.language} code={info.code} network={info.network} />
          )}
          {soon && (
            <button type="button" disabled aria-label={soon} title={soon} className="flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg border border-[#2a3a52] text-[#8c99ad]">
              <PlayIcon />
            </button>
          )}
        </div>
      </div>
      <div
        className="overflow-x-auto px-5 py-4 font-mono text-sm leading-relaxed [&_pre]:!bg-transparent [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]"
        dangerouslySetInnerHTML={{ __html: highlighted }}
      />
    </div>
  );
}
