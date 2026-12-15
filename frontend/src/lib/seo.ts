import type { Metadata } from "next";
import { currentOf, placeOf, STATUS_LABELS, type AuthorProfile } from "./authorProfile";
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
type ProfileLdInput = AuthorRef & { bio?: string | null; links?: Partial<Record<string, string>> }
  & Partial<Omit<AuthorProfile, "name" | "links">> & { published_count?: number; created_at?: string | null; updated_at?: string | null };

/**
 * Avtor sahifasi: ProfilePage → Person (Google ProfilePage tavsiyalari). Faqat sahifada ko'rinadigan
 * faktlar: kasbi, o'qish/ish joyi, yashash joyi, bilim sohalari, tarmoqlar, yozgan materiallar soni.
 */
export function profileLd(a: ProfileLdInput, extra: { summary?: string; topics?: string[] } = {}) {
  const sameAs = Object.values(a.links ?? {}).filter((u): u is string => Boolean(u));
  const education = a.education ?? [];
  const study = a.status === "student" || a.status === "pupil" ? currentOf(education) : undefined;
  const work = currentOf(a.experience ?? []);
  const place = placeOf({ city: a.city ?? null, region: a.region ?? null, country: a.country ?? null });
  const knowsAbout = [...new Set([...(a.skills ?? []), ...(extra.topics ?? [])])];
  const description = extra.summary || a.bio;
  const jobTitle = a.headline || (a.status && a.status !== "other" ? STATUS_LABELS[a.status] : null);
  const school = (name: string) => ({ "@type": "EducationalOrganization", name });

  return {
    "@type": "ProfilePage",
    ...(a.created_at ? { dateCreated: a.created_at } : {}),
    ...(a.updated_at ? { dateModified: a.updated_at } : {}),
    mainEntity: {
      ...personLd(a),
      ...(description ? { description } : {}),
      ...(a.avatar_url ? { image: a.avatar_url } : {}),
      ...(jobTitle ? { jobTitle } : {}),
      ...(education.length ? { alumniOf: education.map((e) => school(e.school)) } : {}),
      ...(study ? { affiliation: school(study.school) } : {}),
      ...(work ? { worksFor: { "@type": "Organization", name: work.org } } : {}),
      ...(place ? { homeLocation: { "@type": "Place", name: place, address: {
        "@type": "PostalAddress",
        ...(a.city ? { addressLocality: a.city } : {}),
        ...(a.region ? { addressRegion: a.region } : {}),
        ...(a.country ? { addressCountry: a.country } : {}),
      } } } : {}),
      ...(knowsAbout.length ? { knowsAbout } : {}),
      ...(sameAs.length ? { sameAs } : {}),
      ...(a.email ? { email: a.email } : {}),
      ...(a.phone ? { telephone: a.phone } : {}),
      ...(a.published_count ? { agentInteractionStatistic: {
        "@type": "InteractionCounter", interactionType: "https://schema.org/WriteAction", userInteractionCount: a.published_count,
      } } : {}),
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
