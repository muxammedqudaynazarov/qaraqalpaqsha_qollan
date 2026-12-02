import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthorCard } from "./AuthorCard";
import { AuthorLine } from "./AuthorLine";
import { Header } from "./Header";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("AuthorLine", () => {
  it("links every author to their page, in order", () => {
    const out = html(<AuthorLine authors={[
      { slug: "bek", name: "Bek", avatar_url: null },
      { slug: "ali", name: "Ali", avatar_url: "https://avatars.yandex.net/a" },
    ]} />);

    expect(out).toContain('href="/authors/bek"');
    expect(out).toContain('href="/authors/ali"');
    expect(out.indexOf("Bek")).toBeLessThan(out.indexOf("Ali"));
    expect(out).toContain('src="https://avatars.yandex.net/a"');
    expect(out).toContain('referrerPolicy="no-referrer"');
  });

  it("shows the initial when there is no avatar", () => {
    expect(html(<AuthorLine authors={[{ slug: "bek", name: "bek Avtor", avatar_url: null }]} />)).toContain(">B<");
  });

  it("renders nothing without authors", () => {
    expect(html(<AuthorLine authors={[]} />)).toBe("");
    expect(html(<AuthorLine authors={undefined} />)).toBe("");
  });
});

describe("AuthorCard", () => {
  it("shows the name, bio and number of materials", () => {
    const out = html(<AuthorCard author={{ slug: "ali", name: "Ali", avatar_url: null, bio: "Mug'allim", published_count: 3 }} />);
    expect(out).toContain('href="/authors/ali"');
    expect(out).toContain("Mug&#x27;allim");
    expect(out).toContain("3");
  });
});

describe("Header", () => {
  it("has a login link", () => {
    expect(html(<Header />)).toContain('href="/login"');
  });
});
