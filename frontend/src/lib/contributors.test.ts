import { describe, expect, it } from "vitest";
import { marksFor } from "./contributors";
import type { Contributor } from "./types";

const c = (n: number, keys: string[]): Contributor => ({ n, name: `K${n}`, slug: null, date: "2026-12-09T10:00:00+05:00", parts: keys.map((key) => ({ key, title: key })) });

describe("marksFor", () => {
  it("puts section changes on their headings and everything else on the title", () => {
    const marks = marksFor([c(1, ["title", "section:qateler"]), c(2, ["section:qateler", "intro", "heading:atsız"])]);
    expect(marks.headings).toEqual({ qateler: [1, 2] });
    expect(marks.title).toEqual([1, 2]);
  });

  it("gives nothing for no contributors", () => {
    expect(marksFor(undefined)).toEqual({ headings: {}, title: [] });
  });
});
