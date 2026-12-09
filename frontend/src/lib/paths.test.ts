import { describe, expect, it } from "vitest";
import { paths } from "./paths";

describe("paths", () => {
  it("builds the same URLs as the backend search results", () => {
    expect(paths.lesson("cpp-sabaqligi", "kirispe")).toBe("/tutorials/cpp-sabaqligi/kirispe");
    expect(paths.referenceEntry("html", "a")).toBe("/reference/html/a");
    expect(paths.referenceAttribute("html", "a", "href")).toBe("/reference/html/a/href");
    expect(paths.article("x")).toBe("/news/x");
    expect(paths.articles()).toBe("/news");
    expect(paths.recipe("x")).toBe("/recipes/x");
    expect(paths.task("x")).toBe("/practice/x");
    expect(paths.language("cpp")).toBe("/languages/cpp");
    expect(paths.search("a b")).toBe("/search?q=a+b");
    expect(paths.page("about")).toBe("/about");
    expect(paths.author("ali-avtor")).toBe("/authors/ali-avtor");
  });
});
