import { attributesToProps, domToReact, htmlToDOM, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import { createElement, type ReactNode } from "react";
import { isElement, parseCodeBlock, type CodeBlockInfo } from "@/lib/content";
import { highlight } from "@/lib/highlight";
import { Callout, type CalloutKind } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { ContribRefs } from "./Contributors";

/** Ruxsat etilgan teglar va atributlar (backend tozalaydi; bu — ikkinchi himoya qatlami). */
const ALLOWED: Record<string, string[]> = {
  p: ["data-align"], br: [], hr: [], strong: [], b: [], em: [], i: [], u: [], s: [], sub: [], sup: [], mark: [], kbd: [], code: [],
  h2: ["id", "data-align"], h3: ["id", "data-align"], h4: ["id", "data-align"], blockquote: [], ul: [], ol: [], li: [],
  table: [], thead: [], tbody: [], tfoot: [], tr: [], caption: [], th: ["colspan", "rowspan", "scope"], td: ["colspan", "rowspan"],
  details: [], summary: [], a: ["href", "title", "target"], img: ["src", "alt", "title", "width", "height"], div: [], pre: [],
};
/** Ichidagi matn ham ko'rsatilmaydigan teglar. */
const DROPPED = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "form", "input", "button", "textarea", "select", "link", "meta", "base"]);
const CALLOUTS = new Set(["output", "tip", "note", "task"]);
const ALIGNMENTS = new Set(["left", "center", "right", "justify"]);

const safeHref = (href: string) => /^(https?:|mailto:|\/|#)/i.test(href.trim());
const safeSrc = (src: string) => /^(https?:\/\/|\/)/i.test(src.trim());

function cleanAttribs(name: string, attribs: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of ALLOWED[name] ?? []) {
    const value = attribs[key];
    if (value === undefined) continue;
    if (key === "href" && !safeHref(value)) continue;
    if (key === "src" && !safeSrc(value)) continue;
    if (key === "id" && !/^[a-z][a-z0-9-]*$/.test(value)) continue;
    if (key === "data-align" && !ALIGNMENTS.has(value)) continue;
    out[key] = value;
  }
  if (name === "a" && out.target) out.rel = "noopener noreferrer";
  return out;
}

/** `body_html` → React: kod bloklari ranglanadi, maxsus bloklar komponentga aylanadi. */
export async function renderContent(html: string, marks: Record<string, number[]> = {}): Promise<ReactNode> {
  const dom = htmlToDOM(html ?? "") as DOMNode[];

  const key = (info: CodeBlockInfo) => `${info.language}\u0000${info.code}`;
  const highlighted = new Map<string, string>();
  const collect = async (nodes: DOMNode[]): Promise<void> => {
    for (const node of nodes) {
      if (!isElement(node)) continue;
      const info = parseCodeBlock(node);
      if (info) highlighted.set(key(info), await highlight(info.code, info.language));
      else await collect(node.children as DOMNode[]);
    }
  };
  await collect(dom);

  const options: HTMLReactParserOptions = {
    replace(node) {
      if (!isElement(node)) return undefined;
      const children = () => domToReact(node.children as DOMNode[], options);

      if (DROPPED.has(node.name)) return <></>;

      const info = parseCodeBlock(node);
      if (info) return <CodeBlock info={info} highlighted={highlighted.get(key(info)) ?? ""} />;

      if (node.name === "div" && CALLOUTS.has(node.attribs["data-type"])) {
        return <Callout kind={node.attribs["data-type"] as CalloutKind}>{children()}</Callout>;
      }
      if (node.name === "table") {
        return <div className="overflow-x-auto rounded-xl border border-line"><table>{children()}</table></div>;
      }
      if (!(node.name in ALLOWED)) return <>{children()}</>;

      const attribs = cleanAttribs(node.name, node.attribs);
      const props = attributesToProps(attribs);
      // O'zgartirish kiritilgan bo'lim sarlavhasi: [n] belgisi (pastdagi "Ózgeris kirgizgenler" ga havola).
      if (node.name === "h2" && attribs.id && marks[attribs.id]) {
        return createElement(node.name, props, children(), <ContribRefs key="refs" numbers={marks[attribs.id]} />);
      }
      return createElement(node.name, props, node.children.length ? children() : undefined);
    },
  };

  return domToReact(dom, options);
}

export async function ContentRenderer({ html, marks }: { html: string; marks?: Record<string, number[]> }) {
  return <div className="prose-kaa">{await renderContent(html, marks)}</div>;
}
