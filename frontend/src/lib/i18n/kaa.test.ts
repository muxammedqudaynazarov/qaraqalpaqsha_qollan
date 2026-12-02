import { describe, expect, it } from "vitest";
import { t } from "./kaa";

function leaves(value: unknown, path = "t"): [string, unknown][] {
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([k, v]) => leaves(v, `${path}.${k}`));
  }
  return [[path, value]];
}

describe("kaa dictionary", () => {
  it("has only non-empty strings or functions", () => {
    for (const [path, value] of leaves(t)) {
      const ok = (typeof value === "string" && value.trim() !== "") || typeof value === "function";
      expect(ok, path).toBe(true);
    }
  });

  it("has the main navigation entries", () => {
    expect(Object.keys(t.nav)).toEqual(expect.arrayContaining(["sabaqliqlar", "qollanbalar", "maqalalar", "tapsirmalar", "telegram"]));
  });

  it("uses the site name QollanUZ and the spelling Web", () => {
    expect(t.site.name).toBe("QollanUZ");
    const all = JSON.stringify(t);
    expect(all).not.toMatch(/\bVeb\b/);
    expect(all).not.toMatch(/nıqlamalıq/i);
  });
});
