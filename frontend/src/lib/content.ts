import type { DOMNode, Element } from "html-react-parser";

/** Brauzer ichida (JS oynasi) ishga tushadigan tillar. */
export const BROWSER_LANGS = ["html", "css", "javascript"] as const;
/** Server runner'da ishga tushadigan tillar (4-bosqich). */
export const SERVER_LANGS = ["c", "cpp", "csharp", "python", "php", "node"] as const;

export type BrowserLang = (typeof BROWSER_LANGS)[number];

export type CodeBlockInfo = {
  language: string;
  code: string;
  runnable: boolean;
  network: boolean;
  dataset: string | undefined;
};

/** Element ichidagi matn (entity'lar htmlparser2 tomonidan decode qilingan). */
export function textOf(node: DOMNode): string {
  if (node.type === "text") return (node as { data: string }).data;
  if (isElement(node)) return node.children.map((c) => textOf(c as DOMNode)).join("");
  return "";
}

/** domhandler nusxalari modul chegarasida farq qilishi mumkin, shuning uchun `instanceof` emas. */
export function isElement(node: DOMNode): node is Element {
  return node.type === "tag" || node.type === "script" || node.type === "style";
}

/** `<pre><code class="language-x" data-…>` blokini o'qiydi; boshqa elementlar uchun null. */
export function parseCodeBlock(node: DOMNode): CodeBlockInfo | null {
  if (!isElement(node) || node.name !== "pre") return null;
  const code = node.children.find((c): c is Element => isElement(c as DOMNode) && (c as Element).name === "code");
  if (!code) return null;

  const match = /(?:^|\s)language-([a-z0-9+#-]+)/.exec(code.attribs.class ?? "");

  return {
    language: match?.[1] ?? "text",
    code: textOf(code).replace(/\n$/, ""),
    runnable: code.attribs["data-runnable"] === "true",
    network: code.attribs["data-network"] === "true",
    dataset: code.attribs["data-dataset"] || undefined,
  };
}

export const isBrowserLang = (lang: string): lang is BrowserLang => (BROWSER_LANGS as readonly string[]).includes(lang);
export const isServerLang = (lang: string) => (SERVER_LANGS as readonly string[]).includes(lang);

/** "Usı bette" mundarijasi uchun `id` li h2 sarlavhalar. */
export function extractHeadings(html: string): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const m of html.matchAll(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g)) {
    const id = /\sid="([a-z][a-z0-9-]*)"/.exec(m[1])?.[1];
    if (!id) continue;
    const label = m[2].replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    if (label) out.push({ id, label });
  }
  return out;
}

/** Darsning kursdagi o'rni (1-dan): `position` raqami emas, ro'yxatdagi tartibi. */
export function lessonProgress(lessons: { slug: string }[], slug: string): { current: number; total: number; percent: number } {
  const total = Math.max(lessons.length, 1);
  const current = Math.max(lessons.findIndex((l) => l.slug === slug), 0) + 1;
  return { current, total, percent: Math.round((current / total) * 100) };
}
