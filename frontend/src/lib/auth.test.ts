import { describe, expect, it } from "vitest";
import { safeNext } from "./auth";

describe("safeNext", () => {
  it("allows only admin pages as a place to return to after login", () => {
    expect(safeNext("/admin/suggest/articles/12")).toBe("/admin/suggest/articles/12");
    expect(safeNext("/admin")).toBe("/admin");
    expect(safeNext("//evil.example/admin")).toBeNull();
    expect(safeNext("https://evil.example")).toBeNull();
    expect(safeNext("/admin/../login")).toBeNull();
    expect(safeNext("/administrator")).toBeNull();
    expect(safeNext(undefined)).toBeNull();
  });
});
