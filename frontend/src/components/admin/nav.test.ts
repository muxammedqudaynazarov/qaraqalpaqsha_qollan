import { describe, expect, it } from "vitest";
import { adminNav } from "./nav";

const hrefs = (role: "admin" | "editor" | "volunteer") => adminNav(role).flatMap((g) => g.items.map((i) => i.href));

describe("admin navigation", () => {
  it("hides users and settings from non-admins", () => {
    expect(hrefs("volunteer")).not.toContain("/dashboard/users");
    expect(hrefs("volunteer")).not.toContain("/dashboard/settings");
    expect(hrefs("editor")).not.toContain("/dashboard/users");
    expect(hrefs("admin")).toEqual(expect.arrayContaining(["/dashboard/users", "/dashboard/settings"]));
  });

  it("shows the review queue only to the admin, and structure to editors too", () => {
    expect(hrefs("volunteer")).not.toContain("/dashboard/review");
    expect(hrefs("volunteer")).not.toContain("/dashboard/structure/languages");
    expect(hrefs("editor")).not.toContain("/dashboard/review");
    expect(hrefs("editor")).toContain("/dashboard/structure/languages");
    expect(hrefs("admin")).toContain("/dashboard/review");
  });

  it("gives everyone content, media, authors and profile", () => {
    expect(hrefs("volunteer")).toEqual(expect.arrayContaining([
      "/dashboard", "/dashboard/suggestions", "/dashboard/content/articles", "/dashboard/content/lessons", "/dashboard/media", "/dashboard/authors", "/dashboard/profile",
    ]));
  });
});
