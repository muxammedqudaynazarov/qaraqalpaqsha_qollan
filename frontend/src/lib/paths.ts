/** Frontend manzillari (inglizcha) — backend SearchResult.path bilan bir xil bo'lishi shart. */
const e = encodeURIComponent;

export const paths = {
  home: () => "/",
  language: (lang: string) => `/languages/${e(lang)}`,
  courses: () => "/tutorials",
  course: (course: string) => `/tutorials/${e(course)}`,
  lesson: (course: string, lesson: string) => `/tutorials/${e(course)}/${e(lesson)}`,
  references: () => "/reference",
  referenceIndex: (lang: string) => `/reference/${e(lang)}`,
  referenceEntry: (lang: string, entry: string) => `/reference/${e(lang)}/${e(entry)}`,
  referenceAttribute: (lang: string, entry: string, attribute: string) => `/reference/${e(lang)}/${e(entry)}/${e(attribute)}`,
  // "Jańalıqlar" (texnologiya yangiliklari) — ichki nomi articles, manzili /news.
  articles: () => "/news",
  article: (slug: string) => `/news/${e(slug)}`,
  recipes: () => "/recipes",
  recipe: (slug: string) => `/recipes/${e(slug)}`,
  tasks: () => "/practice",
  task: (slug: string) => `/practice/${e(slug)}`,
  page: (slug: string) => `/${e(slug)}`,
  authors: () => "/authors",
  author: (slug: string) => `/authors/${e(slug)}`,
  suggest: (type: string, id: number) => `/dashboard/suggest/${type}/${id}`,
  adminSuggestions: () => "/dashboard/suggestions",
  adminSuggestion: (id: number) => `/dashboard/suggestions/${id}`,
  admin: () => "/dashboard",
  login: () => "/login",
  register: () => "/register",
  search: (q: string) => `/search?${new URLSearchParams({ q })}`,
};
