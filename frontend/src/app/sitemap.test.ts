import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => {
  const page = <T,>(data: T[]) => async () => ({ data, meta: { current_page: 1, last_page: 1, per_page: 20, total: data.length } });
  return {
    api: {
      languages: async () => [], courses: async () => [],
      authors: async () => [{ slug: "ali", name: "Ali", avatar_url: null, bio: null, published_count: 1 }],
      articles: page([{ slug: "jana" }]),
      recipes: page([{ slug: "ortaga" }]),
      tasks: page([{ slug: "birinshi" }]),
    },
  };
});

describe("sitemap", () => {
  it("lists authors, news, recipes and tasks with absolute URLs", async () => {
    const { default: sitemap } = await import("./sitemap");
    const urls = (await sitemap()).map((u) => u.url);

    expect(urls).toEqual(expect.arrayContaining([
      "https://qollan.uz/", "https://qollan.uz/authors", "https://qollan.uz/authors/ali",
      "https://qollan.uz/news/jana", "https://qollan.uz/recipes/ortaga", "https://qollan.uz/practice/birinshi",
    ]));
  });
});
