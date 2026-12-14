import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { KeywordTags } from "./KeywordTags";

describe("KeywordTags", () => {
  it("shows the keywords as links to the site search", () => {
    const out = renderToStaticMarkup(<KeywordTags keywords={["HTML qaraqalpaqsha", "Sayt jaratıw"]} />);
    expect(out).toContain(t.keywords.title);
    expect(out).toContain('href="/search?q=HTML%20qaraqalpaqsha"');
    expect(out).toContain("Sayt jaratıw");
  });

  it("renders nothing without keywords", () => {
    expect(renderToStaticMarkup(<KeywordTags keywords={[]} />)).toBe("");
  });
});
