import { describe, expect, it } from "vitest";
import { safeNext } from "./auth";

describe("safeNext", () => {
  it("allows only admin pages as a place to return to after login", () => {
    expect(safeNext("/dashboard/suggest/articles/12")).toBe("/dashboard/suggest/articles/12");
    expect(safeNext("/dashboard")).toBe("/dashboard");
    expect(safeNext("//evil.example/admin")).toBeNull();
    expect(safeNext("https://evil.example")).toBeNull();
    expect(safeNext("/dashboard/../login")).toBeNull();
    expect(safeNext("/dashboards")).toBeNull();
    expect(safeNext(undefined)).toBeNull();
  });
});
