import { diffWordsWithSpace } from "diff";

export type DiffPart = { value: string; added?: boolean; removed?: boolean };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " " };
const BLOCK_END = /<\/(p|h[1-6]|li|pre|div|tr|blockquote|summary|details|figcaption)>|<br\s*\/?>/gi;

/** HTML'ni o'qiladigan matnga: bloklar alohida qatorda, teglar olib tashlanadi, belgilar ochiladi. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(BLOCK_END, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#?\w+);/g, (m, name: string) => ENTITIES[name] ?? m)
    .split("\n").map((line) => line.trimEnd()).filter((line) => line.trim() !== "").join("\n");
}

/** So'zma-so'z farq (bo'shliqlar ham saqlanadi). */
export function wordDiff(before: string, after: string): DiffPart[] {
  return diffWordsWithSpace(before, after).map(({ value, added, removed }) => ({ value, added, removed }));
}
