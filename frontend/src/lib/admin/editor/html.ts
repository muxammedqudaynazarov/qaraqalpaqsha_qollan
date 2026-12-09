/** Saqlashdan oldingi HTML ishlovi (brauzerda). */

import { kaaSlug } from "@/lib/slug";

export { kaaSlug };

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
