import type {
  Article, AuthorDetail, AuthorSummary, Course, Home, Language, LanguageDetail, Lesson, Page, Paginated, Recipe,
  ReferenceEntry, ReferenceIndex, SearchResult, Settings, Task,
} from "./types";

/** Backend javob bermadi yoki 5xx qaytardi — sahifa xato holatini ko'rsatadi. */
export class ApiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiUnavailableError";
  }
}

export const REVALIDATE_SECONDS = 300;

const e = encodeURIComponent;
const baseUrl = () => (process.env.API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/**
 * `/api/v1{path}` ni o'qiydi. Kesh: `revalidate: 300`, tag'lar `content` + berilganlar
 * (backend `/api/revalidate` orqali shu tag'larni yangilaydi). 404 → null.
 */
export async function apiGet<T>(path: string, tags: string[]): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/api/v1${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["content", ...tags] },
    });
  } catch (error) {
    throw new ApiUnavailableError(`API unreachable: ${(error as Error).message}`);
  }

  if (response.status === 404) return null;
  if (!response.ok) throw new ApiUnavailableError(`API ${response.status} for ${path}`);

  return (await response.json()) as T;
}

async function item<T>(path: string, tags: string[]): Promise<T | null> {
  return (await apiGet<{ data: T }>(path, tags))?.data ?? null;
}

function query(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][];
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : "";
}

export const api = {
  home: () => item<Home>("/home", ["home"]),
  settings: () => item<Settings>("/settings", ["settings"]),
  languages: () => item<Language[]>("/languages", ["languages"]),
  language: (slug: string) => item<LanguageDetail>(`/languages/${e(slug)}`, ["languages"]),
  reference: (lang: string) => item<ReferenceIndex>(`/languages/${e(lang)}/reference`, ["reference-entries"]),
  referenceEntry: (lang: string, entry: string) =>
    item<ReferenceEntry>(`/languages/${e(lang)}/reference/${e(entry)}`, ["reference-entries", `reference-entries:${lang}/${entry}`]),
  referenceAttribute: (lang: string, entry: string, attribute: string) =>
    item<ReferenceEntry>(`/languages/${e(lang)}/reference/${e(entry)}/${e(attribute)}`,
      ["reference-entries", `reference-entries:${lang}/${entry}/${attribute}`]),
  courses: (lang?: string) => item<Course[]>(`/courses${query({ language: lang })}`, ["lessons"]),
  course: (slug: string) => item<Course>(`/courses/${e(slug)}`, ["lessons"]),
  lesson: (course: string, lesson: string) =>
    item<Lesson>(`/courses/${e(course)}/lessons/${e(lesson)}`, ["lessons", `lessons:${course}/${lesson}`]),
  articles: (page = 1, lang?: string) => apiGet<Paginated<Article>>(`/articles${query({ page, language: lang })}`, ["articles"]),
  article: (slug: string) => item<Article>(`/articles/${e(slug)}`, ["articles", `articles:${slug}`]),
  recipes: (page = 1) => apiGet<Paginated<Recipe>>(`/recipes${query({ page })}`, ["recipes"]),
  recipe: (slug: string) => item<Recipe>(`/recipes/${e(slug)}`, ["recipes", `recipes:${slug}`]),
  tasks: (page = 1, difficulty?: string) => apiGet<Paginated<Task>>(`/tasks${query({ page, difficulty })}`, ["tasks"]),
  task: (slug: string) => item<Task>(`/tasks/${e(slug)}`, ["tasks", `tasks:${slug}`]),
  authors: () => item<AuthorSummary[]>("/authors", ["authors"]),
  author: (slug: string) => item<AuthorDetail>(`/authors/${e(slug)}`, ["authors", `authors:${slug}`]),
  page: (slug: string) => item<Page>(`/pages/${e(slug)}`, ["pages", `pages:${slug}`]),
  search: (q: string) => item<{ query: string; results: SearchResult[] }>(`/search${query({ q })}`, ["search"]),
};
