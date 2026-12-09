import { describe, expect, it } from "vitest";
import config from "../../next.config";

describe("redirects", () => {
  it("sends old article links to the news section", async () => {
    const rules = (await config.redirects!()) as { source: string; destination: string; permanent: boolean }[];
    const to = (source: string) => rules.find((r) => r.source === source)?.destination;

    expect(to("/articles")).toBe("/news");
    expect(to("/articles/:path*")).toBe("/news/:path*");
    expect(to("/maqalalar")).toBe("/news");
    expect(rules.every((r) => r.permanent)).toBe(true);
  });
});
