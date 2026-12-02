import { htmlToDOM } from "html-react-parser";
import { describe, expect, it } from "vitest";
import { parseCodeBlock } from "./content";

const first = (html: string) => htmlToDOM(html)[0];

describe("parseCodeBlock", () => {
  it("reads language, runnable flag and decoded code", () => {
    const block = parseCodeBlock(first('<pre><code class="language-cpp" data-runnable="true">#include &lt;iostream&gt;</code></pre>'));

    expect(block).toEqual({ language: "cpp", code: "#include <iostream>", runnable: true, network: false, dataset: undefined });
  });

  it("reads SQL dataset and network markers", () => {
    expect(parseCodeBlock(first('<pre><code class="language-sql" data-dataset="student">SELECT 1;</code></pre>'))?.dataset).toBe("student");
    expect(parseCodeBlock(first('<pre><code class="language-javascript" data-network="true">x</code></pre>'))?.network).toBe(true);
  });

  it("falls back to plain text and ignores non-code elements", () => {
    expect(parseCodeBlock(first("<pre><code>x</code></pre>"))?.language).toBe("text");
    expect(parseCodeBlock(first("<p>x</p>"))).toBeNull();
  });
});

describe("lessonProgress", () => {
  it("counts the lesson's place in the course, not its position number", async () => {
    const { lessonProgress } = await import("./content");
    const lessons = [{ slug: "kirispe", position: 4 }, { slug: "cikller", position: 7 }];

    expect(lessonProgress(lessons, "kirispe")).toEqual({ current: 1, total: 2, percent: 50 });
    expect(lessonProgress(lessons, "cikller")).toEqual({ current: 2, total: 2, percent: 100 });
    const single = [{ slug: "a", position: 4 }];
    expect(lessonProgress(single, "a")).toEqual({ current: 1, total: 1, percent: 100 });
    expect(lessonProgress([], "x")).toEqual({ current: 1, total: 1, percent: 100 });
  });
});

describe("extractHeadings with other attributes", () => {
  it("finds h2 ids whatever the attribute order", async () => {
    const { extractHeadings } = await import("./content");
    expect(extractHeadings('<h2 data-align="center" id="kirispe">Kirispe</h2><h2 id="bas" data-align="right">Bas</h2>'))
      .toEqual([{ id: "kirispe", label: "Kirispe" }, { id: "bas", label: "Bas" }]);
  });
});
