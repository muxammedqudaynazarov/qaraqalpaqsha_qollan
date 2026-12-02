import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderContent } from "./ContentRenderer";

const render = async (html: string) => renderToStaticMarkup(<>{await renderContent(html)}</>);

describe("renderContent", () => {
  it("drops scripts, iframes, event handlers and javascript: links", async () => {
    const out = await render('<p onclick="x()">a</p><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(2)">l</a>');

    expect(out).not.toMatch(/script|iframe|onclick|alert|javascript:/);
    expect(out).toContain("<p>a</p>");
  });

  it("renders callouts with their Karakalpak heading", async () => {
    const out = await render('<div data-type="tip"><p>Atlar túsinikli bolsın.</p></div>');

    expect(out).toContain("Keńes");
    expect(out).toContain("Atlar túsinikli bolsın.");
  });

  it("highlights code and offers the playground for browser languages", async () => {
    const out = await render('<pre><code class="language-html" data-runnable="true">&lt;p&gt;Sálem&lt;/p&gt;</code></pre>');

    expect(out).toContain("Ózińiz sınap kóriń");
    expect(out).toContain("Sálem");
    expect(out).toContain('class="shiki');
  });

  it("wraps long code lines instead of scrolling sideways", async () => {
    const out = await render(`<pre><code class="language-html">&lt;p&gt;${"Lorem ipsum dolor sit amet ".repeat(20)}&lt;/p&gt;</code></pre>`);

    expect(out).toContain("[&amp;_pre]:whitespace-pre-wrap");
    expect(out).toContain("[&amp;_pre]:[overflow-wrap:anywhere]");
  });

  it("keeps the alignment chosen in the editor", async () => {
    expect(await render('<p data-align="center">Orta</p>')).toContain('data-align="center"');
  });

  it("marks server languages as coming soon", async () => {
    const out = await render('<pre><code class="language-cpp" data-runnable="true">int main() {}</code></pre>');

    expect(out).toContain("tez arada");
    expect(out).not.toContain("Ózińiz sınap kóriń");
  });

  it("wraps tables in a scroll box and keeps heading ids", async () => {
    const out = await render('<h2 id="misal">Mısal</h2><table><tbody><tr><td>1</td></tr></tbody></table>');

    expect(out).toContain('<h2 id="misal">Mısal</h2>');
    expect(out).toMatch(/<div class="[^"]*overflow-x-auto[^"]*"><table>/);
  });

  it("renders unknown tags as their text", async () => {
    expect(await render("<p><font>matn</font></p>")).toBe("<p>matn</p>");
  });
});
