/** Slug (URL qismi): backend `Kaa::slug` bilan bir xil qoidalar. */

const KAA: Record<string, string> = { á: "a", ǵ: "g", ı: "i", í: "i", ń: "n", ó: "o", ú: "u", ş: "s", ç: "c" };

/** Backend `Kaa::slug` bilan bir xil qoidalar: qoraqalpoq harflari → ASCII, C++ → cpp, C# → csharp. */
export function kaaSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/c\+\+/g, "cpp")
    .replace(/c#/g, "csharp")
    .replace(/[áǵıíńóúşç]/g, (ch) => KAA[ch] ?? ch)
    .replace(/['ʻʼ`’‘]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Sarlavha o'zgarganda slug: foydalanuvchi slugni qo'lda o'zgartirmagan bo'lsa (bo'sh yoki eski
 * sarlavhadan yasalgan bo'lsa) — yangi sarlavhadan yasaladi, aks holda qo'lda yozilgani qoladi.
 */
export function followSlug(previousTitle: string, currentSlug: string, nextTitle: string): string {
  return currentSlug === "" || currentSlug === kaaSlug(previousTitle) ? kaaSlug(nextTitle) : currentSlug;
}
