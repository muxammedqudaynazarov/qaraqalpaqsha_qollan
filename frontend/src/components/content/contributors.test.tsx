import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { ContribRefs, ContributorsList } from "./Contributors";
import { renderContent } from "./ContentRenderer";

describe("ContributorsList", () => {
  it("lists contributors like references, with the parts they changed", () => {
    const out = renderToStaticMarkup(<ContributorsList contributors={[
      { n: 1, name: "GÚLNAR VOLONTYOR", slug: "gulnar", date: "2026-12-09T10:00:00+05:00", parts: [{ key: "title", title: "Atı" }, { key: "section:qateler", title: "Qáteler" }] },
      { n: 2, name: "Ali", slug: null, date: "2026-12-10T10:00:00+05:00", parts: [{ key: "intro", title: "Kirispe" }] },
    ]} />);

    expect(out).toContain(t.contributors.title);
    expect(out).toContain('id="contrib-1"');
    expect(out).toContain('href="/authors/gulnar"');
    expect(out).toContain("Gúlnar Volontyor");
    expect(out).toContain("«Atı», «Qáteler»");
    expect(out).toContain('id="contrib-2"');
    expect(out).not.toContain('href="/authors/"');
  });

  it("renders nothing without contributors", () => {
    expect(renderToStaticMarkup(<ContributorsList contributors={[]} />)).toBe("");
  });
});

describe("contribution marks", () => {
  it("links each number to its entry in the list", () => {
    const out = renderToStaticMarkup(<ContribRefs numbers={[1, 3]} />);
    expect(out).toContain('href="#contrib-1"');
    expect(out).toContain("[3]");
  });

  it("adds the marks to the changed section headings in the text", async () => {
    const out = renderToStaticMarkup(<>{await renderContent('<h2 id="qateler">Qáteler</h2><p>x</p><h2 id="basqa">Basqa</h2>', { qateler: [2] })}</>);
    expect(out).toMatch(/<h2 id="qateler">Qáteler<sup[^>]*><a href="#contrib-2"[^>]*>\[2\]<\/a><\/sup><\/h2>/);
    expect(out).toContain('<h2 id="basqa">Basqa</h2>');
  });
});
