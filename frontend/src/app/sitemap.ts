import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { paths } from "@/lib/paths";

const site = () => (process.env.SITE_URL ?? "https://qollan.uz").replace(/\/$/, "");

/** Barcha ochiq sahifalar; backend ishlamasa — faqat asosiy bo'limlar. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: string[] = ["/", paths.courses(), paths.references(), paths.articles(), paths.recipes(), paths.tasks()];

  try {
    const [languages, courses, authors] = await Promise.all([api.languages(), api.courses(), api.authors()]);
    for (const a of authors ?? []) urls.push(paths.author(a.slug));
    for (const l of languages ?? []) {
      urls.push(paths.language(l.slug), paths.referenceIndex(l.slug));
      const index = await api.reference(l.slug);
      for (const g of index?.groups ?? []) {
        for (const e of g.entries) {
          urls.push(paths.referenceEntry(l.slug, e.slug));
          for (const c of e.children) urls.push(paths.referenceAttribute(l.slug, e.slug, c.slug));
        }
      }
    }
    for (const c of courses ?? []) {
      urls.push(paths.course(c.slug));
      const detail = await api.course(c.slug);
      for (const lesson of detail?.lessons ?? []) urls.push(paths.lesson(c.slug, lesson.slug));
    }
    for (let page = 1, last = 1; page <= last && page <= 20; page++) {
      const result = await api.articles(page);
      last = result?.meta.last_page ?? 1;
      for (const a of result?.data ?? []) urls.push(paths.article(a.slug));
    }
  } catch {
    // backend vaqtincha ishlamayapti — asosiy bo'limlar yetarli
  }

  return [...new Set(urls)].map((url) => ({ url: `${site()}${url}` }));
}
