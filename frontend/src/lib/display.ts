/** Ko'rinish yordamchilari: ism, bosh harflar, sokin ranglar, til belgisi. */

// Qoraqalpoq lotin alifbosi: Í ning kichigi — ı (nuqtasiz).
const LOWER: Record<string, string> = { Í: "ı", I: "i" };

/** BUTUNLAY KATTA harfli ismlarni oddiy ko'rinishga keltiradi; aralash harfli ismga tegmaydi. */
export function displayName(name: string): string {
  if (/\p{Ll}/u.test(name)) return name;
  return name.replace(/\p{Lu}+/gu, (word) => {
    const lower = [...word].map((ch) => LOWER[ch] ?? ch.toLowerCase()).join("");
    return word.charAt(0) + lower.slice(1);
  });
}

export function initials(name: string): string {
  const letters = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
  return letters || "?";
}

/** Sokin rang juftlari (fon, matn) — yorqin ranglarsiz. */
export const TINTS = [
  { bg: "#e6f4f2", fg: "#0b5f5a" },
  { bg: "#eceff7", fg: "#3d4a7a" },
  { bg: "#f1edf6", fg: "#5b4a7d" },
  { bg: "#f5efe6", fg: "#7a5a2e" },
  { bg: "#e9f1f7", fg: "#2f5d7c" },
  { bg: "#edf3ea", fg: "#44663a" },
] as const;

export function tintFor(key: string): (typeof TINTS)[number] {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return TINTS[hash % TINTS.length];
}

// Qisqa nom til nomini takrorlaydigan joyda (HTML, CSS, PHP, SQL) belgi ishlatiladi.
const MARKS: Record<string, string> = {
  html: "</>", css: "{ }", javascript: "JS", typescript: "TS", php: "<?", csharp: "C#", cpp: "C++", c: "C",
  python: "Py", sql: "DB", java: "Jv", go: "Go", rust: "Rs",
};

/** Til uchun qisqa, kodga o'xshash belgi (kartochka va ro'yxatlarda). */
export function languageMark(slug: string, name: string): string {
  return MARKS[slug] ?? name.slice(0, 2);
}
