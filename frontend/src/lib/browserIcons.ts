import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BROWSERS, type BrowserKey } from "./browsers";

let cache: Partial<Record<BrowserKey, string>> | null = null;

/**
 * `public/browsers/{chrome,edge,…}.svg|png` fayllari bo'lsa — ularning manzillari.
 * Rasmiy logotiplarni sayt egasi o'zi qo'yadi; fayl bo'lmasa jadvalda bosh harf ko'rinadi.
 */
export function browserIcons(): Partial<Record<BrowserKey, string>> {
  if (cache) return cache;
  const found: Partial<Record<BrowserKey, string>> = {};
  for (const { key } of BROWSERS) {
    for (const ext of ["svg", "png", "webp"]) {
      if (existsSync(join(process.cwd(), "public", "browsers", `${key}.${ext}`))) {
        found[key] = `/browsers/${key}.${ext}`;
        break;
      }
    }
  }
  return (cache = found);
}
