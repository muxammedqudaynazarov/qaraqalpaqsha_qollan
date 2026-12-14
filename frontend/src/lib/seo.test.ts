import { describe, expect, it, vi } from "vitest";
import { articleLd, authorsMeta, courseLd, pageMeta } from "./seo";

vi.mock("server-only", () => ({}));

const ali = { slug: "ali", name: "Ali Avtor", avatar_url: null };
const bek = { slug: "bek", name: "Bek", avatar_url: null };

describe("authorsMeta", () => {
  it("turns content authors into <meta name=author> entries with their page", () => {
    expect(authorsMeta([ali, bek])).toEqual([{ name: "Ali Avtor", url: "/authors/ali" }, { name: "Bek", url: "/authors/bek" }]);
  });

  it("adds nothing when there are no authors", () => {
    expect(authorsMeta(undefined)).toBeUndefined();
    expect(authorsMeta([])).toBeUndefined();
  });
});

describe("content page metadata", () => {
  it("includes the authors on every content page", async () => {
    vi.doMock("@/lib/api", () => {
      const base = { slug: "s", title: "T", summary: null, excerpt: null, authors: [ali],
        course: { slug: "c", title: "C" }, language: { slug: "html", name: "HTML" }, parent: { slug: "a", title: "<a>" } };
      const one = async () => base;
      return { api: { article: one, lesson: one, referenceEntry: one, referenceAttribute: one, recipe: one, task: one } };
    });
    const props = { params: Promise.resolve({ slug: "s", course: "c", lesson: "s", lang: "html", entry: "a", attribute: "s" }) };
    const pages = await Promise.all([
      import("@/app/(site)/news/[slug]/page"),
      import("@/app/(site)/tutorials/[course]/[lesson]/page"),
      import("@/app/(site)/reference/[lang]/[entry]/page"),
      import("@/app/(site)/reference/[lang]/[entry]/[attribute]/page"),
      import("@/app/(site)/recipes/[slug]/page"),
      import("@/app/(site)/practice/[slug]/page"),
    ]);

    for (const page of pages) {
      const meta = await page.generateMetadata(props as never);
      expect(meta.authors).toEqual([{ name: "Ali Avtor", url: "/authors/ali" }]);
    }
  });
});

describe("pageMeta", () => {
  it("gives every page a canonical URL, Open Graph and Twitter tags", async () => {
    const { pageMeta } = await import("./seo");
    const meta = pageMeta({ title: "<a> tegi", description: "Silteme", path: "/reference/html/a" });

    expect(meta.title).toBe("<a> tegi");
    expect(meta.description).toBe("Silteme");
    expect(meta.alternates?.canonical).toBe("/reference/html/a");
    expect(meta.openGraph).toMatchObject({ title: "<a> tegi", description: "Silteme", url: "/reference/html/a", siteName: "QollanUZ", type: "website" });
    expect(meta.twitter).toMatchObject({ card: "summary", title: "<a> tegi" });
  });

  it("falls back to the site tagline and marks articles", async () => {
    const { pageMeta } = await import("./seo");
    const meta = pageMeta({ title: "Jańalıq", path: "/news/x", type: "article", publishedTime: "2026-12-01T10:00:00Z", authors: [ali] });

    expect(meta.description).toContain("programmalastırıw");
    expect(meta.openGraph).toMatchObject({ type: "article", publishedTime: "2026-12-01T10:00:00Z" });
    expect(meta.authors).toEqual([{ name: "Ali Avtor", url: "/authors/ali" }]);
  });
});

describe("JsonLd", () => {
  it("renders structured data that cannot break out of its script tag", async () => {
    const { JsonLd } = await import("@/components/JsonLd");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const out = renderToStaticMarkup(JsonLd({ data: { "@type": "Person", name: "</script><script>alert(1)</script>" } }));

    expect(out).toContain('type="application/ld+json"');
    expect(out).not.toContain("</script><script>");
    expect(out).toContain("\\u003c/script");
  });
});

describe("site verification", () => {
  it("adds Google and Yandex verification meta tags from the admin settings", async () => {
    vi.doMock("@/lib/server", () => ({
      safeSettings: async () => ({ telegram_url: null, site_description: null, popular_searches: [], google_site_verification: "g-code", yandex_verification: "y-code" }),
    }));
    vi.resetModules();
    const { generateMetadata } = await import("@/app/layout");
    const meta = await generateMetadata();

    expect(meta.verification).toEqual({ google: "g-code", yandex: "y-code" });
    expect(meta.openGraph).toMatchObject({ siteName: "QollanUZ", locale: "kaa" });
  });
});

describe("author page metadata", () => {
  it("is titled with the author's name and describes their materials", async () => {
    vi.doMock("@/lib/api", () => ({
      api: { author: async () => ({ slug: "abilkasimov", name: "ABILKASÍMOV QUDAYBERGEN", avatar_url: null, bio: null, links: {}, published_count: 3,
        articles: [], lessons: [{ slug: "l", title: "HTML kirispe", course: { slug: "c", title: "C" } }], reference_entries: [], recipes: [], tasks: [] }) },
    }));
    vi.resetModules();
    const page = await import("@/app/(site)/authors/[slug]/page");
    const meta = await page.generateMetadata({ params: Promise.resolve({ slug: "abilkasimov" }) });

    expect(meta.title).toBe("ABILKASÍMOV QUDAYBERGEN");
    expect(String(meta.description)).toContain("ABILKASÍMOV QUDAYBERGEN");
    expect(String(meta.description)).toContain("3");
    expect(meta.alternates?.canonical).toBe("/authors/abilkasimov");
    expect(meta.openGraph).toMatchObject({ type: "profile" });
  });
});

describe("structured data builders", () => {
  it("describes the site with a search action", async () => {
    const { websiteLd } = await import("./seo");
    expect(websiteLd()).toMatchObject({
      "@type": "WebSite", name: "QollanUZ", url: "https://qollan.uz/",
      potentialAction: { "@type": "SearchAction", target: "https://qollan.uz/search?q={search_term_string}", "query-input": "required name=search_term_string" },
    });
  });

  it("describes an author profile page", async () => {
    const { profileLd } = await import("./seo");
    const ld = profileLd({ slug: "ali", name: "ABILKASÍMOV QUDAYBERGEN", avatar_url: "https://x/a.png", bio: "Mug'allim", links: { github: "https://github.com/ali" } });
    expect(ld).toMatchObject({
      "@type": "ProfilePage",
      mainEntity: { "@type": "Person", name: "ABILKASÍMOV QUDAYBERGEN", url: "https://qollan.uz/authors/ali", description: "Mug'allim", image: "https://x/a.png", sameAs: ["https://github.com/ali"] },
    });
  });

  it("describes an article with its authors and publisher", async () => {
    const { articleLd } = await import("./seo");
    const ld = articleLd({ type: "NewsArticle", title: "Jańalıq", description: "Qısqa", path: "/news/x", publishedTime: "2026-12-01T10:00:00Z", authors: [ali] });
    expect(ld).toMatchObject({
      "@type": "NewsArticle", headline: "Jańalıq", description: "Qısqa", url: "https://qollan.uz/news/x", datePublished: "2026-12-01T10:00:00Z",
      inLanguage: "kaa", author: [{ "@type": "Person", name: "Ali Avtor", url: "https://qollan.uz/authors/ali" }],
      publisher: { "@type": "Organization", name: "QollanUZ" },
    });
  });
});

describe("courseLd", () => {
  it("adds the cover as the course image", () => {
    expect(courseLd({ title: "HTML", path: "/tutorials/html", image: "https://qollan.uz/storage/media/k.webp" }).image).toBe("https://qollan.uz/storage/media/k.webp");
    expect(courseLd({ title: "HTML", path: "/tutorials/html" })).not.toHaveProperty("image");
  });
});

describe("pageMeta keywords", () => {
  it("lists the keywords with their plain-keyboard spellings", () => {
    expect(pageMeta({ title: "HTML", path: "/reference/html", keywords: ["Sayt jaratıw"] }).keywords).toEqual(["Sayt jaratıw", "Sayt jaratiw"]);
    expect(pageMeta({ title: "HTML", path: "/reference/html" })).not.toHaveProperty("keywords");
  });

  it("puts keywords into the article structured data", () => {
    expect(articleLd({ type: "TechArticle", title: "a", path: "/a", keywords: ["HTML qollanba", "teg"] }).keywords).toBe("HTML qollanba, teg");
  });
});
