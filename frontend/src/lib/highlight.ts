import { createHighlighter, type Highlighter } from "shiki";

const LANGS = ["html", "css", "javascript", "typescript", "c", "cpp", "csharp", "python", "php", "sql", "json", "bash"];
const ALIASES: Record<string, string> = { js: "javascript", node: "javascript", ts: "typescript", sh: "bash", "c#": "csharp", "c++": "cpp" };
const THEME = "github-dark";

let highlighter: Promise<Highlighter> | null = null;

/** Kodni serverda HTML'ga ranglaydi (Shiki matnni o'zi ekranlaydi). */
export async function highlight(code: string, language: string): Promise<string> {
  highlighter ??= createHighlighter({ themes: [THEME], langs: LANGS });
  const lang = ALIASES[language] ?? language;

  return (await highlighter).codeToHtml(code, { lang: LANGS.includes(lang) ? lang : "text", theme: THEME });
}
