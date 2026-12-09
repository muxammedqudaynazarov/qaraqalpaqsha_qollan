import type { Contributor } from "./types";

export type ContribMarks = { headings: Record<string, number[]>; title: number[] };

/** Qaysi sarlavha yonida qaysi [n] turadi: bo'lim o'zgarishlari — o'z sarlavhasida, qolganlari — material nomida. */
export function marksFor(contributors: Contributor[] | undefined): ContribMarks {
  const headings: Record<string, number[]> = {};
  const title = new Set<number>();
  for (const c of contributors ?? []) {
    for (const { key } of c.parts) {
      if (key.startsWith("section:")) {
        const id = key.slice("section:".length);
        headings[id] = [...new Set([...(headings[id] ?? []), c.n])].sort((a, b) => a - b);
      } else {
        title.add(c.n);
      }
    }
  }
  return { headings, title: [...title].sort((a, b) => a - b) };
}
