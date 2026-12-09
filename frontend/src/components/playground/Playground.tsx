"use client";

import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n/kaa";
import { buildSandboxDocument, SANDBOX_ATTRS, type SandboxLanguage } from "@/lib/sandbox/document";
import { LOOP_LIMIT_MESSAGE } from "@/lib/sandbox/loopProtect";
import { isSandboxMessage } from "@/lib/sandbox/messages";

type Line = { level: string; text: string };
const EXTENSIONS = { html: [html()], css: [css()], javascript: [javascript()] };

export function Playground({ language, initialCode, network }: { language: SandboxLanguage; initialCode: string; network: boolean }) {
  const [code, setCode] = useState(initialCode);
  // Birinchi ochilishda boshlang'ich kod darhol ishga tushadi. Hujjat iframe "ready" deganda yuboriladi.
  const [srcdoc, setSrcdoc] = useState<string | null>(() => buildSandboxDocument({ language, code: initialCode, network }));
  const pending = useRef<string | null>(srcdoc);
  const [runId, setRunId] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const frame = useRef<HTMLIFrameElement>(null);

  const run = useCallback(() => {
    setLines([]);
    const doc = buildSandboxDocument({ language, code, network });
    pending.current = doc;
    setSrcdoc(doc);
    setRunId((n) => n + 1); // iframe har safar yangidan yaratiladi
  }, [language, code, network]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // Faqat o'zimizning iframe'dan va faqat kutilgan sxemadagi xabarlar.
      if (!frame.current || event.source !== frame.current.contentWindow || !isSandboxMessage(event.data)) return;
      const { kind, level = "log", text } = event.data;
      if (kind === "ready") {
        // Opaque origin — aniq targetOrigin berib bo'lmaydi; xabar faqat shu iframe oynasiga ketadi.
        frame.current.contentWindow?.postMessage({ kind: "render", html: pending.current ?? "" }, "*");
        return;
      }
      if (kind === "done") return;
      const shown = text.includes(LOOP_LIMIT_MESSAGE) ? t.playground.loopLimit : text;
      setLines((prev) => [...prev.slice(-199), { level: kind === "error" ? "error" : level, text: shown.slice(0, 2000) }]);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const button = "h-10 rounded-lg px-4 text-sm font-semibold";
  // Tarmoq haqidagi eslatma faqat skript ishlaydigan misollarda kerak.
  const hasScript = language === "javascript" || /<script\b/i.test(code);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={run} className={`${button} bg-accent text-white hover:bg-accent-dark`}>▶ {t.playground.run}</button>
        <button type="button" onClick={() => setSrcdoc(null)} className={`${button} border border-line text-ink hover:bg-surface`}>{t.playground.stop}</button>
        <button type="button" onClick={() => setCode(initialCode)} className={`${button} border border-line text-ink hover:bg-surface`}>{t.playground.reset}</button>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-line text-sm">
          <CodeMirror value={code} onChange={setCode} extensions={[...EXTENSIONS[language], EditorView.lineWrapping]} theme="dark" height="360px" basicSetup={{ foldGutter: false }} />
        </div>
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">{t.playground.result}</div>
            {srcdoc !== null && (
              <iframe key={runId} ref={frame} title={t.playground.result} src={network ? "/sandbox?net=1" : "/sandbox"} {...SANDBOX_ATTRS} className={`${lines.length > 0 ? "h-56" : "h-80"} w-full`} />
            )}
          </div>
          {/* Konsol faqat chiqish (console.log) yoki xato bo'lganda ko'rinadi. */}
          {lines.length > 0 && (
            <div className="rounded-xl border border-[#1e2b3f] bg-code">
              <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#8c99ad]">{t.playground.console}</div>
              <pre className="max-h-36 overflow-auto px-3 pb-3 font-mono text-[0.8125rem] leading-relaxed" aria-live="polite">
                {lines.map((line, i) => (
                  <div key={i} className={line.level === "error" ? "text-[#fca5a5]" : line.level === "warn" ? "text-[#f5d08a]" : "text-[#e2e8f0]"}>{line.text}</div>
                ))}
              </pre>
            </div>
          )}
          {!network && hasScript && <p className="text-xs text-subtle">{t.playground.networkOff}</p>}
        </div>
      </div>
    </div>
  );
}
