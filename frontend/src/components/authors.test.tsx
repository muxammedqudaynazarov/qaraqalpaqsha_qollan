import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleCard } from "./ArticleCard";
import { AuthorCard } from "./AuthorCard";
import { AuthorLine } from "./AuthorLine";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { TelegramButton } from "./TelegramButton";
import { t } from "@/lib/i18n/kaa";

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

  it("shows exactly the four main sections, in order", () => {
    const out = html(<Header />);
    const nav = out.slice(out.indexOf("<nav"), out.indexOf("</nav>"));
    const links = [...nav.matchAll(/href="([^"]+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2]]);

    expect(links).toEqual([
      ["/tutorials", "Sabaqlıqlar"],
      ["/reference", "Qollanbalar"],
      ["/news", "Jańalıqlar"],
      ["/practice", "Tapsırmalar"],
    ]);
  });
});

describe("TelegramButton", () => {
  it("is a fixed bottom-right link to the group", () => {
    const out = html(<TelegramButton url="https://t.me/qollan_uz" />);
    expect(out).toContain('href="https://t.me/qollan_uz"');
    expect(out).toContain("fixed");
    expect(out).toContain("bottom-");
    expect(out).toContain("right-");
    expect(out).toContain(`aria-label="${t.nav.telegram}"`);
    expect(out).toContain('rel="noopener noreferrer"');
  });

  it("renders nothing without a group link", () => {
    expect(html(<TelegramButton url={null} />)).toBe("");
  });
});

describe("Footer", () => {
  it("uses the new section names and no recipes link", () => {
    const out = html(<Footer />);
    expect(out).toContain("Qollanbalar");
    expect(out).toContain("Tapsırmalar");
    expect(out).not.toContain('href="/recipes"');
    expect(out).toContain("QollanUZ");
  });

  it("links to the privacy policy (required by Google, Yandex and GitHub sign-in)", () => {
    expect(html(<Footer />)).toContain('href="/privacy"');
  });
});

describe("ArticleCard", () => {
  it("shows each article as a separate bordered block with its details", () => {
    const out = html(<ArticleCard article={{
      slug: "fetch", title: "fetch() menen", excerpt: "Async/await", published_at: "2026-11-30T10:00:00+05:00",
      cover_url: null, languages: [{ slug: "javascript", name: "JavaScript" }], authors: [{ slug: "ali", name: "Ali", avatar_url: null }],
    }} />);

    const articleClass = /^<article class="([^"]*)"/.exec(out)?.[1].split(" ") ?? [];
    expect(articleClass).toEqual(expect.arrayContaining(["border", "border-line", "rounded-xl"]));
    expect(out).toContain('href="/news/fetch"');
    expect(out).toContain("Async/await");
    expect(out).toContain("JavaScript");
    expect(out).toContain('href="/authors/ali"');
  });
});

describe("AuthorCard (new look)", () => {
  it("shows ALL-CAPS names in normal case with tinted initials", () => {
    const out = html(<AuthorCard author={{ slug: "b", name: "BARLÍQBAEV KUANISH MURATBEK ULI", avatar_url: null, bio: null, published_count: 7 }} />);
    expect(out).toContain("Barlıqbaev Kuanish Muratbek Uli");
    expect(out).toContain(">BK<");
    expect(out).toContain("7 material");
  });
});
