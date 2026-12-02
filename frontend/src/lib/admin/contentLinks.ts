import { paths } from "@/lib/paths";
import type { ContentTypeKey } from "./contentTypes";
import type { StructureRow } from "./queries";
import type { ContentItem } from "./types";

/** Nashr qilingan kontentning ochiq saytdagi manzili (dars/yozuv uchun tuzilma ro'yxatlari kerak). */
export function publicPath(type: ContentTypeKey, item: ContentItem, lists: { courses?: StructureRow[]; languages?: StructureRow[] }): string | null {
  switch (type) {
    case "articles": return paths.article(item.slug);
    case "recipes": return paths.recipe(item.slug);
    case "tasks": return paths.task(item.slug);
    case "pages": return paths.page(item.slug);
    case "lessons": {
      const course = lists.courses?.find((c) => c.id === item.fields.course_id);
      return course ? paths.lesson(course.slug, item.slug) : null;
    }
    case "reference-entries": {
      const language = lists.languages?.find((l) => l.id === item.fields.language_id);
      return language ? paths.referenceEntry(language.slug, item.slug) : null;
    }
  }
}
