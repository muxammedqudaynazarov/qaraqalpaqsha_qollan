import type { Metadata } from "next";
import { t } from "./i18n/kaa";
import { keywordVariants } from "./keywords";
import { paths } from "./paths";
import type { AuthorRef } from "./types";

/** `<meta name="author" content="…">` (+ `<link rel="author">` muallif sahifasiga) — har bir muallif uchun. */
export function authorsMeta(authors: AuthorRef[] | undefined): Metadata["authors"] {
  return authors?.length ? authors.map((a) => ({ name: a.name, url: paths.author(a.slug) })) : undefined;
}

type PageMeta = {
  title: string;
  description?: string | null;
  /** Saytdagi yo'l (`/news/x`) — canonical va og:url; to'liq manzil `metadataBase` dan. */
  path: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string | null;
  authors?: AuthorRef[];
  image?: string | null;
  /** Admin kiritgan kalit so'zlar (`<meta name="keywords">`, oddiy klaviatura shakli bilan). */
  keywords?: string[];
};

/** Qidiruv tizimlari uchun sahifa metadatasi: canonical, Open Graph, Twitter, mualliflar, kalit so'zlar. */
export function pageMeta({ title, description, path, type = "website", publishedTime, authors, image, keywords }: PageMeta): Metadata {
  const desc = description?.trim() || t.site.tagline;
  const images = image ? [{ url: image }] : undefined;
  const words = keywordVariants(keywords);

  return {
    title,
    description: desc,
    ...(words.length ? { keywords: words } : {}),
    alternates: { canonical: path },
    authors: authorsMeta(authors),
    openGraph: {
      title,
      description: desc,
      url: path,
      siteName: t.site.name,
      locale: "kaa",
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && authors?.length ? { authors: authors.map((a) => paths.author(a.slug)) } : {}),
      ...(images ? { images } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: desc, ...(images ? { images } : {}) },
  };
}

const site = () => (process.env.SITE_URL ?? "https://qollan.uz").replace(/\/$/, "");

/** JSON-LD ichidagi to'liq manzil. */
export const absolute = (path: string) => `${site()}${path}`;

/** schema.org Person (muallif). */
export const personLd = (a: AuthorRef) => ({ "@type": "Person", name: a.name, url: absolute(paths.author(a.slug)) });

export const publisherLd = () => ({ "@type": "Organization", name: t.site.name, url: absolute("/") });

/** Bosh sahifa: sayt va uning qidiruvi (Google sitelinks qidiruv maydoni). */
export const websiteLd = () => ({
  "@type": "WebSite",
  name: t.site.name,
  url: absolute("/"),
  inLanguage: "kaa",
  description: t.site.tagline,
  potentialAction: {
    "@type": "SearchAction",
    target: `${absolute("/search")}?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

/** Muallif sahifasi: ProfilePage → Person (ism bo'yicha qidiruvda topilishi uchun). */
export function profileLd(a: AuthorRef & { bio?: string | null; links?: Partial<Record<string, string>> }) {
  const sameAs = Object.values(a.links ?? {}).filter((u): u is string => Boolean(u));
  return {
    "@type": "ProfilePage",
    mainEntity: {
      ...personLd(a),
      ...(a.bio ? { description: a.bio } : {}),
      ...(a.avatar_url ? { image: a.avatar_url } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
  };
}

/** Material: yangilik (NewsArticle), dars va qollanba (TechArticle). */
export function articleLd({ type, title, description, path, publishedTime, authors, image, keywords }: {
  type: "NewsArticle" | "TechArticle" | "Article"; title: string; description?: string | null; path: string;
  publishedTime?: string | null; authors?: AuthorRef[]; image?: string | null; keywords?: string[];
}) {
  return {
    "@type": type,
    headline: title.slice(0, 110),
    ...(description ? { description } : {}),
    url: absolute(path),
    mainEntityOfPage: absolute(path),
    inLanguage: "kaa",
    ...(publishedTime ? { datePublished: publishedTime } : {}),
    ...(image ? { image } : {}),
    ...(keywords?.length ? { keywords: keywords.join(", ") } : {}),
    ...(authors?.length ? { author: authors.map(personLd) } : {}),
    publisher: publisherLd(),
  };
}

/** Kurs (Sabaqlıq). */
export const courseLd = (c: { title: string; description?: string | null; path: string; image?: string | null }) => ({
  "@type": "Course",
  name: c.title,
  ...(c.description ? { description: c.description } : {}),
  ...(c.image ? { image: c.image } : {}),
  url: absolute(c.path),
  inLanguage: "kaa",
  provider: publisherLd(),
});
