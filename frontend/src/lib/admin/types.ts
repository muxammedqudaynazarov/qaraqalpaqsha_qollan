import type { AuthorProfile } from "@/lib/authorProfile";

/** Laravel `/api/admin` javoblarining shakllari. */
export type Role = "admin" | "editor" | "volunteer";
export type ContentStatus = "draft" | "in_review" | "published";

export type Staff = {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
  must_change_password: boolean;
  has_password: boolean;
  providers: string[];
  author: { id: number; slug: string } | null;
  /** Nashrni tasdiqlay oladimi (faqat admin). */
  can_approve?: boolean;
  created_at: string | null;
};

export type Meta = { current_page: number; last_page: number; per_page: number; total: number };
export type Page<T> = { data: T[]; meta: Meta };
export type One<T> = { data: T };

export type AuthConfig = { registration_open: boolean; providers: string[]; turnstile_site_key: string | null };

export type AuthorItem = Omit<AuthorProfile, "name"> & {
  id: number;
  slug: string;
  name: string;
  bio: string | null;
  avatar_url: string | null;
  avatar_media_id: number | null;
  cover_url: string | null;
  cover_media_id: number | null;
  user_id: number | null;
  /** Bitta avtor javobida: ochiq saytdagi faktlar (tayyor matn oldindan ko'rinishi uchun). */
  public_stats?: { published_count: number; topics: string[]; sample: string[] };
  /** Faqat admin ko'radi. */
  user?: { id: number; name: string; email: string };
};

/** Kontentdagi muallif: mavjud profil (`id` bilan) yoki qo'lda yozilgan yangi nom (`id` siz). */
export type AuthorChip = { id?: number; slug?: string; name: string; avatar_url?: string | null };

export type ContentItem = {
  id: number;
  type: string;
  slug: string;
  title: string;
  status: ContentStatus;
  review_note: string | null;
  author: { id: number; name: string } | null;
  reviewer: { id: number; name: string } | null;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  fields: Record<string, unknown>;
  authors?: AuthorChip[];
  /** Qollanba atributi bo'lsa — ota teg. */
  parent?: { id: number; title: string } | null;
};

export type Revision = { id: number; created_at: string; user: { id: number; name: string } | null; snapshot?: Record<string, unknown> };

export type MediaItem = {
  id: number;
  url: string;
  original_name: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  created_at: string | null;
};

export type Dashboard = {
  in_review: Record<string, number>;
  published: Record<string, number>;
  my_drafts: number;
  pending_suggestions: number;
};

export type SuggestionStatus = "pending" | "accepted" | "rejected";

/** O'zgartirish taklifi (backend EditSuggestionResource). */
export type EditSuggestion = {
  id: number;
  type: string;
  target: { id: number; title: string; path: string | null } | null;
  fields: string[];
  note: string | null;
  status: SuggestionStatus;
  review_note: string | null;
  user: { id: number; name: string } | null;
  reviewer: { id: number; name: string } | null;
  created_at: string | null;
  reviewed_at: string | null;
  proposed?: Record<string, string | null>;
  base?: Record<string, string | null>;
  current?: Record<string, string | null> | null;
  stale?: boolean;
};

/** Taklif formasi uchun material (GET /suggestions/target/{type}/{id}). */
export type SuggestionTarget = { type: string; id: number; title: string; editable: string[]; fields: Record<string, string | null> };
