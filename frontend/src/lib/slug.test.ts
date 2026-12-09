import { describe, expect, it } from "vitest";
import { followSlug, kaaSlug } from "./slug";

describe("kaaSlug", () => {
  it("drops special characters and joins words with hyphens", () => {
    expect(kaaSlug("  <form> tegi: forma jaratıw!  ")).toBe("form-tegi-forma-jaratiw");
    expect(kaaSlug("Ózgeriwshiler   hám  tiplar")).toBe("ozgeriwshiler-ham-tiplar");
    expect(kaaSlug("C++ hám C# — salıstırıw")).toBe("cpp-ham-csharp-salistiriw");
    expect(kaaSlug("O'zgaruvchi «nusqa» (2026)")).toBe("ozgaruvchi-nusqa-2026");
  });
});

describe("followSlug", () => {
  it("follows the title while the slug was not edited by hand", () => {
    expect(followSlug("", "", "Jańa maqala")).toBe("jana-maqala");
    expect(followSlug("Jańa", "jana", "Jańa maqala")).toBe("jana-maqala");
  });

  it("keeps a slug the editor typed", () => {
    expect(followSlug("Jańa", "oz-slugim", "Jańa maqala")).toBe("oz-slugim");
  });
});
