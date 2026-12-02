import { describe, expect, it, vi } from "vitest";
import { authorsMeta } from "./seo";

vi.mock("server-only", () => ({}));

const ali = { slug: "ali", name: "Ali Avtor", avatar_url: null };
const bek = { slug: "bek", name: "Bek", avatar_url: null };

describe("authorsMeta", () => {
  it("turns content authors into <meta name=author> entries with their page", () => {
    expect(authorsMeta([ali, bek])).toEqual([{ name: "Ali Avtor", url: "/authors/ali" }, { name: "Bek", url: "/authors/bek" }]);
  });

  it("adds nothing when there are no authors", () => {
    expect(authorsMeta(undefined)).toBeUndefined();
    expect(authorsMeta([])).toBeUndefined();
  });
});

describe("content page metadata", () => {
  it("includes the authors on every content page", async () => {
    vi.doMock("@/lib/api", () => {
      const base = { slug: "s", title: "T", summary: null, excerpt: null, authors: [ali],
        course: { slug: "c", title: "C" }, language: { slug: "html", name: "HTML" }, parent: { slug: "a", title: "<a>" } };
      const one = async () => base;
      return { api: { article: one, lesson: one, referenceEntry: one, referenceAttribute: one, recipe: one, task: one } };
    });
    const props = { params: Promise.resolve({ slug: "s", course: "c", lesson: "s", lang: "html", entry: "a", attribute: "s" }) };
    const pages = await Promise.all([
      import("@/app/(site)/articles/[slug]/page"),
      import("@/app/(site)/tutorials/[course]/[lesson]/page"),
      import("@/app/(site)/reference/[lang]/[entry]/page"),
      import("@/app/(site)/reference/[lang]/[entry]/[attribute]/page"),
      import("@/app/(site)/recipes/[slug]/page"),
      import("@/app/(site)/practice/[slug]/page"),
    ]);

    for (const page of pages) {
      const meta = await page.generateMetadata(props as never);
      expect(meta.authors).toEqual([{ name: "Ali Avtor", url: "/authors/ali" }]);
    }
  });
});
