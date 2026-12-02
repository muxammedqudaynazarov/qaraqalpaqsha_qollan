import { t } from "@/lib/i18n/kaa";

/** Backend `ContentType` enum bilan bir xil kalitlar. */
export const CONTENT_TYPES = {
  lessons: { label: t.admin.nav.lessons, hasAuthors: true },
  "reference-entries": { label: t.admin.nav.referenceEntries, hasAuthors: true },
  articles: { label: t.admin.nav.articles, hasAuthors: true },
  recipes: { label: t.admin.nav.recipes, hasAuthors: true },
  tasks: { label: t.admin.nav.tasks, hasAuthors: true },
  pages: { label: t.admin.nav.pages, hasAuthors: false },
} as const;

export type ContentTypeKey = keyof typeof CONTENT_TYPES;

export const isContentType = (value: string): value is ContentTypeKey => value in CONTENT_TYPES;
