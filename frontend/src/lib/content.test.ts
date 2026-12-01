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
