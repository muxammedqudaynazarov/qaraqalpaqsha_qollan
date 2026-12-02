/** Saqlashdan oldingi HTML ishlovi (brauzerda). */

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
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** `<h2>` larga "Usı bette" mundarijasi uchun `id` beradi (mavjudini saqlaydi, takrorlarga -2, -3). */
export function addHeadingIds(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const headings = Array.from(doc.body.querySelectorAll("h2"));
  const used = new Set(headings.map((h) => h.id).filter(Boolean));

  for (const h of headings) {
    if (h.id) continue;
    let base = kaaSlug(h.textContent ?? "").slice(0, 50) || "bolim";
    if (!/^[a-z]/.test(base)) base = `h-${base}`;
    let id = base;
    for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    h.id = id;
  }

  return doc.body.innerHTML;
}
