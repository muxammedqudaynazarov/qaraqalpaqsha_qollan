import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";

const cache = new Map<string, Record<string, string>>();

/**
 * `public/{folder}/{key}.svg|png|webp` fayllari bo'lsa — ularning manzillari.
 * Rasmiy logotiplarni sayt egasi o'zi qo'yadi; fayl bo'lmasa komponent logotipsiz ko'rinadi.
 */
export function publicIcons<K extends string>(folder: string, keys: readonly K[]): Partial<Record<K, string>> {
  const hit = cache.get(folder);
  if (hit) return hit as Partial<Record<K, string>>;
  const found: Record<string, string> = {};
  for (const key of keys) {
    for (const ext of ["svg", "png", "webp"]) {
      if (existsSync(join(process.cwd(), "public", folder, `${key}.${ext}`))) {
        found[key] = `/${folder}/${key}.${ext}`;
        break;
      }
    }
  }
  cache.set(folder, found);
  return found as Partial<Record<K, string>>;
}
