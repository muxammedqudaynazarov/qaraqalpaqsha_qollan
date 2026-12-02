import { Extension, mergeAttributes, Node, type Extensions } from "@tiptap/core";
import CodeBlock from "@tiptap/extension-code-block";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";

/**
 * Muharrir chiqaradigan HTML backend `ContentSanitizer` allowlist'iga mos (spec 5.1, 5.5):
 * `<pre><code class="language-x" data-runnable data-network data-dataset>`, `div[data-type]`,
 * `<details><summary>`, `h2–h4[id]`, o'z serverimizdagi rasmlar.
 */

export const CALLOUT_KINDS = ["tip", "note", "output", "task"] as const;
export type CalloutKind = (typeof CALLOUT_KINDS)[number];

const flag = (code: Element | null, name: string) => code?.getAttribute(name) === "true";

export const CodeBlockPlus = CodeBlock.extend({
  addAttributes() {
    const codeOf = (el: HTMLElement) => el.querySelector("code");
    return {
      language: {
        default: null,
        parseHTML: (el: HTMLElement) => /(?:^|\s)language-([a-z0-9+#-]+)/.exec(codeOf(el)?.className ?? "")?.[1] ?? null,
        rendered: false,
      },
      runnable: { default: false, parseHTML: (el: HTMLElement) => flag(codeOf(el), "data-runnable"), rendered: false },
      network: { default: false, parseHTML: (el: HTMLElement) => flag(codeOf(el), "data-network"), rendered: false },
      dataset: { default: null, parseHTML: (el: HTMLElement) => codeOf(el)?.getAttribute("data-dataset") || null, rendered: false },
    };
  },
  renderHTML({ node }) {
    const { language, runnable, network, dataset } = node.attrs;
    return ["pre", ["code", {
      class: language ? `language-${language}` : null,
      "data-runnable": runnable ? "true" : null,
      "data-network": runnable && network ? "true" : null,
      "data-dataset": runnable && dataset ? dataset : null,
    }, 0]];
  },
});

/** "Nátiyje", "Keńes", "Eskertpe", "Tapsırma" bloklari: `<div data-type="…">`. */
export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return { kind: { default: "tip", parseHTML: (el: HTMLElement) => el.getAttribute("data-type"), renderHTML: (a) => ({ "data-type": a.kind }) } };
  },
  parseHTML() {
    return CALLOUT_KINDS.map((kind) => ({ tag: `div[data-type="${kind}"]` }));
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { class: undefined }), 0];
  },
});

export const DetailsSummary = Node.create({
  name: "detailsSummary",
  content: "inline*",
  defining: true,
  parseHTML: () => [{ tag: "summary" }],
  renderHTML: () => ["summary", 0],
});

/** `<details>` muharrirda ochiq `div` sifatida ko'rinadi (yopiq details ichini tahrirlab bo'lmaydi). */
export const Details = Node.create({
  name: "details",
  group: "block",
  content: "detailsSummary block+",
  defining: true,
  parseHTML: () => [{ tag: "details" }],
  renderHTML: () => ["details", 0],
  addNodeView() {
    return () => {
      const dom = document.createElement("div");
      dom.className = "editor-details";
      return { dom, contentDOM: dom };
    };
  },
});

const HeadingWithId = Heading.extend({
  // Sahifada h1 — sarlavha; kontentdagi h1 (masalan nusxa olingan matnda) h2 ga aylanadi.
  parseHTML() {
    return [{ tag: "h1", attrs: { level: 2 } }, ...(this.parent?.() ?? [])];
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      id: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute("id") || null, renderHTML: (a) => (a.id ? { id: a.id } : {}) },
    };
  },
});

export const ALIGNMENTS = ["left", "center", "right", "justify"] as const;
export type Alignment = (typeof ALIGNMENTS)[number];

/** Abzas va sarlavhalarni tekislash: `data-align` (backend allowlist'i; `style` saqlanmaydi). */
export const TextAlign = Extension.create({
  name: "textAlign",
  addGlobalAttributes() {
    return [{
      types: ["paragraph", "heading"],
      attributes: {
        align: {
          default: null,
          parseHTML: (el: HTMLElement) => {
            const value = el.getAttribute("data-align") || el.style.textAlign;
            return (ALIGNMENTS as readonly string[]).includes(value) ? value : null;
          },
          renderHTML: (attrs) => (attrs.align ? { "data-align": attrs.align } : {}),
        },
      },
    }];
  },
});

export function buildExtensions(): Extensions {
  return [
    StarterKit.configure({
      heading: false,
      codeBlock: false,
      link: { openOnClick: false, autolink: true, HTMLAttributes: { target: null, rel: null, class: null }, protocols: ["https", "http", "mailto"] },
    }),
    HeadingWithId.configure({ levels: [2, 3, 4] }),
    CodeBlockPlus,
    TextAlign,
    Callout,
    Details,
    DetailsSummary,
    Image.configure({ inline: false }),
    Table.configure({ resizable: false }),
    TableRow,
    TableHeader,
    TableCell,
  ];
}
