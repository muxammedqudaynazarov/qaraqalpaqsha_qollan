import type { AuthorProfile } from "./authorProfile";

/** Laravel `/api/v1` javoblarining shakllari (backend API Resource'lari bilan bir xil). */
export type LanguageRef = { slug: string; name: string };

/** Tildagi ko'rinadigan materiallar soni (backend LanguageStats). */
export type LanguageStats = { courses: number; lessons: number; reference_entries: number; attributes: number };

export type Language = LanguageRef & {
  short_description: string | null;
  category_label: string | null;
  sample_snippet: string | null;
  stats?: LanguageStats;
  keywords?: string[];
};

export type LanguageDetail = Language & {
  courses: { slug: string; title: string; description: string | null; level: string | null; cover_url: string | null; lessons_count: number }[];
  reference_groups: { slug: string; title: string; entries_count: number }[];
};

/** Taklifi qabul qilingan odam va u o'zgartirgan qismlar (backend Contributors::present). */
export type Contributor = { n: number; name: string; slug: string | null; date: string | null; parts: { key: string; title: string }[] };

/** Kontent muallifi (backend V1 AuthorResource::ref). */
export type AuthorRef = { slug: string; name: string; avatar_url: string | null };

export type AuthorSummary = AuthorRef & { headline?: string | null; bio: string | null; published_count: number };

/** Ochiq avtor sahifasi: anketa (lib/authorProfile) + materiallar. */
export type AuthorDetail = AuthorRef & Omit<AuthorProfile, "name"> & {
  bio: string | null;
  cover_url: string | null;
  published_count: number;
  /** Tayyor matn uchun (backend PublicAuthors::summary): materiallar tillari va bir nechta sarlavha. */
  topics: string[];
  sample: string[];
  created_at: string | null;
  updated_at: string | null;
  articles: Article[];
  lessons: { slug: string; title: string; course: { slug: string; title: string } }[];
  reference_entries: { slug: string; title: string; language: LanguageRef; parent: { slug: string; title: string } | null }[];
  recipes: Recipe[];
  tasks: Task[];
};

export type Nav = { slug: string; title: string; position?: number } | null;

export type Course = {
  keywords?: string[];
  slug: string;
  title: string;
  description: string | null;
  level: string | null;
  cover_url: string | null;
  language: LanguageRef;
  lessons_count: number;
  lessons?: { slug: string; position: number; title: string; summary: string | null }[];
};

export type Lesson = {
  keywords?: string[];
  contributors?: Contributor[];
  /** Ichki id — "Ózgertiw usınıw" havolasi uchun. */
  id?: number;
  slug: string;
  position: number;
  title: string;
  summary: string | null;
  body_html: string;
  published_at: string | null;
  authors?: AuthorRef[];
  course: { slug: string; title: string; lessons_count: number; language: LanguageRef };
  prev: Nav;
  next: Nav;
};

export type ReferenceBrief = { slug: string; title: string; summary: string | null };

/** Qollanba mundarijasi: guruhlar → teglar → atributlar. */
export type ReferenceIndex = {
  language: LanguageRef;
  groups: { slug: string; title: string; entries: (ReferenceBrief & { children: ReferenceBrief[] })[] }[];
};

export type ReferenceEntry = {
  keywords?: string[];
  contributors?: Contributor[];
  /** Ichki id — "Ózgertiw usınıw" havolasi uchun. */
  id?: number;
  slug: string;
  title: string;
  summary: string | null;
  syntax: string | null;
  body_html: string;
  browser_support: Record<string, string> | null;
  authors?: AuthorRef[];
  group: { slug: string; title: string };
  language: LanguageRef;
  /** Atribut bo'lsa — ota teg. */
  parent: { slug: string; title: string } | null;
  /** Teg bo'lsa — uning atributlari. */
  attributes: ReferenceBrief[];
  related: { slug: string; title: string }[];
  prev: Nav;
  next: Nav;
};

export type Article = {
  keywords?: string[];
  contributors?: Contributor[];
  /** Ichki id — "Ózgertiw usınıw" havolasi uchun. */
  id?: number;
  slug: string;
  title: string;
  excerpt: string | null;
  published_at: string | null;
  cover_url: string | null;
  languages: LanguageRef[];
  authors?: AuthorRef[];
  body_html?: string;
};

export type Recipe = { id?: number; keywords?: string[]; contributors?: Contributor[]; slug: string; title: string; language: LanguageRef | null; authors?: AuthorRef[]; body_html?: string };

export type Task = {
  keywords?: string[];
  contributors?: Contributor[];
  /** Ichki id — "Ózgertiw usınıw" havolasi uchun. */
  id?: number;
  slug: string;
  title: string;
  difficulty: "ansat" | "orta" | "quramali";
  language: LanguageRef | null;
  authors?: AuthorRef[];
  body_html?: string;
  solution_html?: string | null;
};

export type Page = { slug: string; title: string; body_html: string; keywords?: string[] };

export type Settings = {
  telegram_url: string | null;
  site_description: string | null;
  popular_searches: { label: string; path: string }[];
  google_site_verification?: string | null;
  yandex_verification?: string | null;
  /** Bosh sahifa <title> va kalit so'zlar (admin → Sazlawlar). */
  seo_title?: string | null;
  seo_keywords?: string[];
};

export type Home = {
  languages: Language[];
  latest_articles: Article[];
  recipes: Recipe[];
  tasks: Task[];
  authors: AuthorSummary[];
  settings: Settings;
};

export type SearchResult = { type: "lesson" | "reference" | "article" | "recipe" | "task"; title: string; snippet: string; path: string };

export type Paginated<T> = { data: T[]; meta: { current_page: number; last_page: number; per_page: number; total: number } };
