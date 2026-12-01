import { describe, expect, it } from "vitest";
import { paths } from "./paths";

describe("paths", () => {
  it("builds the same URLs as the backend search results", () => {
    expect(paths.lesson("cpp-sabaqligi", "kirispe")).toBe("/sabaqliqlar/cpp-sabaqligi/kirispe");
    expect(paths.referenceEntry("html", "a")).toBe("/aniqlamaliqlar/html/a");
    expect(paths.article("x")).toBe("/maqalalar/x");
    expect(paths.recipe("x")).toBe("/retseptler/x");
    expect(paths.task("x")).toBe("/amaliyat/x");
    expect(paths.language("cpp")).toBe("/tiller/cpp");
    expect(paths.search("a b")).toBe("/izlew?q=a+b");
  });
});
