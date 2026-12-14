/** Qoraqalpoq harflari → oddiy klaviaturada yoziladigan shakli (odamlar "jaratiw" deb qidiradi, "jaratıw" emas). */
const FOLD: Record<string, string> = { ı: "i", Í: "I", ń: "n", Ń: "N", ǵ: "g", Ǵ: "G", á: "a", Á: "A", ó: "o", Ó: "O", ú: "u", Ú: "U" };

export function foldKaa(text: string): string {
  return text.replace(/[ıÍńŃǵǴáÁóÓúÚ]/g, (ch) => FOLD[ch] ?? ch);
}

/** Har bir kalit so'z yonida uning oddiy klaviatura shakli (farq qilsa); takrorlar (katta-kichik harfsiz) tashlanadi. */
export function keywordVariants(words: readonly string[] | undefined): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const word of words ?? []) {
    for (const variant of [word.trim(), foldKaa(word.trim())]) {
      const key = variant.toLowerCase();
      if (variant && !seen.has(key)) {
        seen.add(key);
        out.push(variant);
      }
    }
  }
  return out;
}
