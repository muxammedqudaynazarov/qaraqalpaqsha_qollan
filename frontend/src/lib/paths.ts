/** Frontend manzillari — backend SearchResult.path bilan bir xil bo'lishi shart. */
const e = encodeURIComponent;

export const paths = {
  home: () => "/",
  language: (lang: string) => `/tiller/${e(lang)}`,
  courses: () => "/sabaqliqlar",
  course: (course: string) => `/sabaqliqlar/${e(course)}`,
  lesson: (course: string, lesson: string) => `/sabaqliqlar/${e(course)}/${e(lesson)}`,
  references: () => "/aniqlamaliqlar",
  referenceIndex: (lang: string) => `/aniqlamaliqlar/${e(lang)}`,
  referenceEntry: (lang: string, entry: string) => `/aniqlamaliqlar/${e(lang)}/${e(entry)}`,
  articles: () => "/maqalalar",
  article: (slug: string) => `/maqalalar/${e(slug)}`,
  recipes: () => "/retseptler",
  recipe: (slug: string) => `/retseptler/${e(slug)}`,
  tasks: () => "/amaliyat",
  task: (slug: string) => `/amaliyat/${e(slug)}`,
  page: (slug: string) => `/${e(slug)}`,
  search: (q: string) => `/izlew?${new URLSearchParams({ q })}`,
};
