import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { SuggestEditLink } from "./SuggestEditLink";

describe("SuggestEditLink", () => {
  it("links to the suggestion form for this material", () => {
    const out = renderToStaticMarkup(<SuggestEditLink type="articles" id={12} />);
    expect(out).toContain('href="/dashboard/suggest/articles/12"');
    expect(out).toContain(t.suggestEdit.link);
    expect(out).toContain('rel="nofollow"');
  });

  it("renders nothing without an id", () => {
    expect(renderToStaticMarkup(<SuggestEditLink type="articles" id={undefined} />)).toBe("");
  });
});
