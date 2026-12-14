import { t } from "@/lib/i18n/kaa";

export type FieldKind = "text" | "textarea" | "number" | "rich" | "select" | "multiselect" | "media" | "browsers" | "code" | "difficulty" | "reference-parent" | "keywords";
export type StructureSource = "languages" | "courses" | "reference-groups";
export type FieldSpec = {
  name: string;
  label: string;
  kind: FieldKind;
  source?: StructureSource;
  required?: boolean;
  hint?: string;
  /** Boshqa maydon qiymatiga qarab yashiriladi (masalan atributda guruh ota tegdan olinadi). */
  hiddenWhen?: (fields: Record<string, unknown>) => boolean;
};

const f = t.admin.fields;
const body: FieldSpec = { name: "body_html", label: f.body_html, kind: "rich" };
/** Qidiruv tizimlari uchun kalit so'zlar (har bir turda, oxirida). */
const keywords: FieldSpec = { name: "keywords", label: f.keywords, kind: "keywords", hint: f.keywordsHint };

/** Backend `ContentType` enum bilan bir xil kalitlar va maydonlar. */
export const CONTENT_TYPES = {
  lessons: {
    label: t.admin.nav.lessons, hasAuthors: true,
    fields: [
      { name: "course_id", label: f.course_id, kind: "select", source: "courses", required: true },
      { name: "position", label: f.position, kind: "number" },
      { name: "summary", label: f.summary, kind: "textarea" },
      body,
      keywords,
    ],
  },
  "reference-entries": {
    label: t.admin.nav.referenceEntries, hasAuthors: true,
    fields: [
      { name: "parent_id", label: f.parent_id, kind: "reference-parent", hint: f.parentHint },
      { name: "group_id", label: f.group_id, kind: "select", source: "reference-groups", required: true, hiddenWhen: (v) => v.parent_id != null },
      { name: "summary", label: f.summary, kind: "text" },
      { name: "syntax", label: f.syntax, kind: "code" },
      body,
      { name: "browser_support", label: f.browser_support, kind: "browsers" },
      keywords,
    ],
  },
  articles: {
    label: t.admin.nav.articles, hasAuthors: true,
    fields: [
      { name: "excerpt", label: f.excerpt, kind: "textarea" },
      { name: "language_ids", label: f.language_ids, kind: "multiselect", source: "languages" },
      { name: "cover_media_id", label: f.cover_media_id, kind: "media" },
      body,
      keywords,
    ],
  },
  recipes: {
    label: t.admin.nav.recipes, hasAuthors: true,
    fields: [{ name: "language_id", label: f.language_id, kind: "select", source: "languages" }, body, keywords],
  },
  tasks: {
    label: t.admin.nav.tasks, hasAuthors: true,
    fields: [
      { name: "language_id", label: f.language_id, kind: "select", source: "languages" },
      { name: "difficulty", label: f.difficulty, kind: "difficulty", required: true },
      body,
      { name: "solution_html", label: f.solution_html, kind: "rich" },
      keywords,
    ],
  },
  pages: { label: t.admin.nav.pages, hasAuthors: false, fields: [body, keywords] },
} satisfies Record<string, { label: string; hasAuthors: boolean; fields: FieldSpec[] }>;

export type ContentTypeKey = keyof typeof CONTENT_TYPES;

export const isContentType = (value: string): value is ContentTypeKey => value in CONTENT_TYPES;
