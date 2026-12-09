import { describe, expect, it } from "vitest";
import { adminNav } from "./nav";

const hrefs = (role: "admin" | "editor" | "volunteer") => adminNav(role).flatMap((g) => g.items.map((i) => i.href));

describe("admin navigation", () => {
  it("hides users and settings from non-admins", () => {
    expect(hrefs("volunteer")).not.toContain("/admin/users");
    expect(hrefs("volunteer")).not.toContain("/admin/settings");
    expect(hrefs("editor")).not.toContain("/admin/users");
    expect(hrefs("admin")).toEqual(expect.arrayContaining(["/admin/users", "/admin/settings"]));
  });

  it("shows the review queue and structure only to reviewers", () => {
    expect(hrefs("volunteer")).not.toContain("/admin/review");
    expect(hrefs("volunteer")).not.toContain("/admin/structure/languages");
    expect(hrefs("editor")).toEqual(expect.arrayContaining(["/admin/review", "/admin/structure/languages"]));
  });

  it("gives everyone content, media, authors and profile", () => {
    expect(hrefs("volunteer")).toEqual(expect.arrayContaining([
      "/admin", "/admin/suggestions", "/admin/content/articles", "/admin/content/lessons", "/admin/media", "/admin/authors", "/admin/profile",
    ]));
  });
});
