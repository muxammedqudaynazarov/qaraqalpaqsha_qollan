import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { extractHeadings } from "@/lib/content";
import { Breadcrumbs } from "./Breadcrumbs";
import { DifficultyBadge } from "./DifficultyBadge";
import { Pagination } from "./Pagination";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Pagination", () => {
  const hrefFor = (n: number) => `/maqalalar?page=${n}`;

  it("has no previous link on the first page", () => {
    const out = html(<Pagination page={1} lastPage={3} hrefFor={hrefFor} />);
    expect(out).not.toContain("Aldıńǵı");
    expect(out).toContain('href="/maqalalar?page=2"');
  });

  it("has no next link on the last page", () => {
    const out = html(<Pagination page={3} lastPage={3} hrefFor={hrefFor} />);
    expect(out).not.toContain("Keyingi");
    expect(out).toContain('href="/maqalalar?page=2"');
  });

  it("renders nothing for a single page", () => {
    expect(html(<Pagination page={1} lastPage={1} hrefFor={hrefFor} />)).toBe("");
  });
});

describe("DifficultyBadge", () => {
  it("shows the Karakalpak label", () => {
    expect(html(<DifficultyBadge value="orta" />)).toContain("Orta");
    expect(html(<DifficultyBadge value="quramali" />)).toContain("Quramalı");
  });
});

describe("Breadcrumbs", () => {
  it("marks the last item as the current page without a link", () => {
    const out = html(<Breadcrumbs items={[{ label: "Bas bet", href: "/" }, { label: "C++" }]} />);
    expect(out).toMatch(/<a [^>]*href="\/"[^>]*>Bas bet<\/a>/);
    expect(out).toMatch(/<span aria-current="page"[^>]*>C\+\+<\/span>/);
  });
});

describe("extractHeadings", () => {
  it("collects h2 headings with ids for the table of contents", () => {
    expect(extractHeadings('<h2 id="misal">Mısal</h2><p>x</p><h2>No id</h2><h2 id="turler">Tiykarǵı <code>int</code></h2>'))
      .toEqual([{ id: "misal", label: "Mısal" }, { id: "turler", label: "Tiykarǵı int" }]);
  });
});
