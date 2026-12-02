// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it } from "vitest";
import { buildExtensions } from "./extensions";
import { addHeadingIds, kaaSlug } from "./html";

let editor: Editor | null = null;
afterEach(() => editor?.destroy());

function roundTrip(html: string): string {
  editor = new Editor({ extensions: buildExtensions(), content: html });
  return editor.getHTML();
}

describe("editor HTML (matches the backend sanitizer allowlist)", () => {
  it("keeps code block language and runnable/network/dataset flags on <code>", () => {
    const html = '<pre><code class="language-sql" data-runnable="true" data-dataset="student">SELECT * FROM student;</code></pre>';
    expect(roundTrip(html)).toBe(html);

    const js = '<pre><code class="language-javascript" data-runnable="true" data-network="true">fetch(url)</code></pre>';
    expect(roundTrip(js)).toBe(js);
  });

  it("drops flags that are not set", () => {
    expect(roundTrip('<pre><code class="language-cpp">int x;</code></pre>')).toBe('<pre><code class="language-cpp">int x;</code></pre>');
  });

  it("keeps output, tip, note and task blocks", () => {
    for (const kind of ["output", "tip", "note", "task"]) {
      const html = `<div data-type="${kind}"><p>Mátin</p></div>`;
      expect(roundTrip(html), kind).toBe(html);
    }
  });

  it("keeps details with a summary", () => {
    const html = "<details><summary>Sheshimi</summary><p>Juwap</p></details>";
    expect(roundTrip(html)).toBe(html);
  });

  it("keeps heading ids and only levels 2–4", () => {
    expect(roundTrip('<h2 id="kirispe">Kirispe</h2>')).toBe('<h2 id="kirispe">Kirispe</h2>');
    expect(roundTrip("<h1>Úlken</h1>")).toBe("<h2>Úlken</h2>");
  });

  it("keeps text alignment on paragraphs and headings as data-align", () => {
    expect(roundTrip('<p data-align="center">Orta</p>')).toBe('<p data-align="center">Orta</p>');
    const h2 = new DOMParser().parseFromString(roundTrip('<h2 id="bas" data-align="right">Bas</h2>'), "text/html").querySelector("h2")!;
    expect([h2.id, h2.getAttribute("data-align"), h2.textContent]).toEqual(["bas", "right", "Bas"]);
    expect(roundTrip('<p style="text-align: justify">J</p>')).toBe('<p data-align="justify">J</p>');
    expect(roundTrip("<p>Ápiwayı</p>")).toBe("<p>Ápiwayı</p>");
  });

  it("renders links without target or rel (the backend adds rel)", () => {
    expect(roundTrip('<p><a href="https://qollan.uz">silteme</a></p>')).toBe('<p><a href="https://qollan.uz">silteme</a></p>');
  });

  it("keeps images", () => {
    expect(roundTrip('<img src="/storage/media/a.png" alt="a">')).toContain('<img src="/storage/media/a.png" alt="a">');
  });

  it("keeps tables", () => {
    const out = roundTrip("<table><tbody><tr><th>A</th></tr><tr><td>1</td></tr></tbody></table>");
    expect(out).toContain("<table");
    expect(out).toContain("<th");
    expect(out).toContain("<td");
  });
});

describe("addHeadingIds", () => {
  it("gives h2 headings a Karakalpak slug id and keeps existing ids", () => {
    expect(addHeadingIds('<h2>Ózgeriwshiler hám tiplar</h2><h2 id="bar">Bar</h2><h3>Ishki</h3>'))
      .toBe('<h2 id="ozgeriwshiler-ham-tiplar">Ózgeriwshiler hám tiplar</h2><h2 id="bar">Bar</h2><h3>Ishki</h3>');
  });

  it("makes duplicate ids unique and ids start with a letter", () => {
    expect(addHeadingIds("<h2>Mısal</h2><h2>Mısal</h2><h2>1-qádem</h2>"))
      .toBe('<h2 id="misal">Mısal</h2><h2 id="misal-2">Mısal</h2><h2 id="h-1-qadem">1-qádem</h2>');
  });
});

describe("kaaSlug", () => {
  it("transliterates Karakalpak letters like the backend", () => {
    expect(kaaSlug("Ájiniyaz Qosıbay")).toBe("ajiniyaz-qosibay");
    expect(kaaSlug("Ǵárezsizlik o'quwshı")).toBe("garezsizlik-oquwshi");
    expect(kaaSlug("C++ hám C#")).toBe("cpp-ham-csharp");
  });
});
