import { describe, expect, it } from "vitest";
import { foldKaa, keywordVariants } from "./keywords";

describe("foldKaa", () => {
  it("writes Karakalpak letters the way people type them on an ordinary keyboard", () => {
    expect(foldKaa("Sayt jaratıw")).toBe("Sayt jaratiw");
    expect(foldKaa("Ańsat ǵárezsiz ÓZGERIS úyreniw Í")).toBe("Ansat garezsiz OZGERIS uyreniw I");
  });
});

describe("keywordVariants", () => {
  it("adds the plain-keyboard spelling next to each keyword, without repeats", () => {
    expect(keywordVariants(["Sayt jaratıw", "HTML qollanba", "sayt jaratiw"])).toEqual(["Sayt jaratıw", "Sayt jaratiw", "HTML qollanba"]);
    expect(keywordVariants(undefined)).toEqual([]);
  });
});
