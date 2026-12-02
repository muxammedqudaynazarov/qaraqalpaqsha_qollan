import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");

describe("global CSS", () => {
  it("keeps element defaults in the base layer so Tailwind classes (text-white buttons) can override them", () => {
    const base = /@layer base\s*{([\s\S]*?)\n}/.exec(css)?.[1] ?? "";
    expect(base).toMatch(/\ba\s*{\s*color:/);

    const outside = css.replace(/@layer base\s*{[\s\S]*?\n}/, "");
    expect(outside).not.toMatch(/(^|\n)a(:hover)?\s*{/);
  });
});

describe("type scale", () => {
  it("is 10% smaller than the browser default (user request)", () => {
    expect(css).toMatch(/html\s*{[^}]*font-size:\s*90%/);
  });
});

describe("content text alignment", () => {
  it("justifies paragraphs on wider screens and honours data-align", () => {
    expect(css).toMatch(/@media \(min-width: 640px\)\s*{[^}]*\.prose-kaa p[^{]*{[^}]*text-align:\s*justify/);
    for (const a of ["left", "center", "right", "justify"]) {
      expect(css).toContain(`.prose-kaa [data-align="${a}"] { text-align: ${a}; }`);
    }
  });
});
