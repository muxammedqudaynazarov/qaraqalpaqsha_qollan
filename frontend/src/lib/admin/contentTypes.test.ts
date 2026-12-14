import { describe, expect, it } from "vitest";
import { CONTENT_TYPES, type ContentTypeKey } from "./contentTypes";

// Backend ContentType::fields() bilan bir xil (related_ids — keyingi bosqichda).
const BACKEND_FIELDS: Record<ContentTypeKey, string[]> = {
  lessons: ["course_id", "position", "summary", "body_html", "keywords"],
  "reference-entries": ["group_id", "parent_id", "summary", "syntax", "body_html", "browser_support", "keywords"],
  articles: ["excerpt", "body_html", "cover_media_id", "language_ids", "keywords"],
  recipes: ["language_id", "body_html", "keywords"],
  tasks: ["language_id", "difficulty", "body_html", "solution_html", "keywords"],
  pages: ["body_html", "keywords"],
};

describe("content types", () => {
  it("edits the same fields as the backend", () => {
    for (const key of Object.keys(BACKEND_FIELDS) as ContentTypeKey[]) {
      expect(CONTENT_TYPES[key].fields.map((f) => f.name).sort(), key).toEqual([...BACKEND_FIELDS[key]].sort());
    }
  });

  it("attaches authors to everything but static pages", () => {
    expect(CONTENT_TYPES.pages.hasAuthors).toBe(false);
    expect(CONTENT_TYPES.articles.hasAuthors).toBe(true);
  });

  it("uses the rich editor for every HTML field", () => {
    for (const type of Object.values(CONTENT_TYPES)) {
      for (const f of type.fields) {
        if (f.name.endsWith("_html")) expect(f.kind, f.name).toBe("rich");
      }
    }
  });
});

describe("publicPath", () => {
  const item = (fields: Record<string, unknown>) => ({ id: 1, type: "x", slug: "s", title: "T", status: "published", review_note: null, author: null, reviewer: null, published_at: null, created_at: null, updated_at: null, fields }) as const;

  it("builds public URLs, resolving course and language slugs", async () => {
    const { publicPath } = await import("./contentLinks");
    expect(publicPath("articles", item({}), {})).toBe("/news/s");
    expect(publicPath("pages", item({}), {})).toBe("/s");
    expect(publicPath("lessons", item({ course_id: 3 }), { courses: [{ id: 3, slug: "cpp" }] })).toBe("/tutorials/cpp/s");
    expect(publicPath("reference-entries", item({ language_id: 2 }), { languages: [{ id: 2, slug: "html" }] })).toBe("/reference/html/s");
    expect(publicPath("lessons", item({ course_id: 9 }), { courses: [] })).toBeNull();
  });
});
