import { displayName } from "./display";

/** Avtor anketasi (backend AuthorProfileFields) va undan tuziladigan, qidiruv tizimlari/AI uchun tayyor matn. */

export type AuthorStatus = "student" | "pupil" | "teacher" | "developer" | "other";
export type Education = { school: string; field: string | null; start: number | null; end: number | null };
export type Experience = { org: string; role: string | null; start: number | null; end: number | null };
export type NetworkKey = "website" | "telegram" | "instagram" | "facebook" | "linkedin" | "github" | "youtube" | "x";

export type AuthorProfile = {
  name: string;
  headline: string | null;
  status: AuthorStatus | null;
  city: string | null;
  region: string | null;
  country: string | null;
  education: Education[];
  experience: Experience[];
  skills: string[];
  email: string | null;
  phone: string | null;
  links: Partial<Record<NetworkKey, string>>;
};

/** Tartib — sahifada ham, matnda ham shu. `username` — `@username` qabul qilinadimi. */
export const NETWORKS: { key: NetworkKey; label: string; username: boolean }[] = [
  { key: "telegram", label: "Telegram", username: true },
  { key: "instagram", label: "Instagram", username: true },
  { key: "facebook", label: "Facebook", username: true },
  { key: "linkedin", label: "LinkedIn", username: true },
  { key: "github", label: "GitHub", username: true },
  { key: "youtube", label: "YouTube", username: true },
  { key: "x", label: "X (Twitter)", username: true },
  { key: "website", label: "Sayt", username: false },
];

export const STATUS_LABELS: Record<AuthorStatus, string> = {
  student: "Student",
  pupil: "Oqıwshı",
  teacher: "Oqıtıwshı",
  developer: "Programmist",
  other: "Basqa",
};

/** Joriy kurs: o'qish boshlangan yildan, sentyabrda almashadi; 1–6 dan tashqarisi — noma'lum. */
export function courseOf(start: number | null, now = new Date()): number | null {
  if (!start) return null;
  const course = now.getFullYear() - start + (now.getMonth() >= 8 ? 1 : 0);
  return course >= 1 && course <= 6 ? course : null;
}

/** Hozir davom etayotgan yozuv: tugash yili yo'q yoki hali kelmagan. */
export function currentOf<T extends { end: number | null }>(rows: T[], now = new Date()): T | undefined {
  return rows.find((row) => row.end === null || row.end > now.getFullYear());
}

export function placeOf(p: Pick<AuthorProfile, "city" | "region" | "country">): string | null {
  return [p.city, p.region, p.country].filter(Boolean).join(", ") || null;
}

export const years = (e: { start: number | null; end: number | null }) =>
  e.start && e.end ? `${e.start}–${e.end}` : e.start ? `${e.start}–` : e.end ? `${e.end}` : null;

const list = (items: (string | null | undefined)[]) => items.filter(Boolean).join(", ");

/**
 * Faqat to'ldirilgan faktlardan qisqa paragraf: sahifada ko'rinadi, meta description va JSON-LD ga ketadi.
 * "Yorliq: qiymat" ko'rinishi — grammatik qo'shimchalarsiz ham to'g'ri o'qiladi.
 */
export function authorSummary(p: AuthorProfile & { published_count: number; topics: string[]; sample: string[] }, now = new Date()): string {
  const name = displayName(p.name);
  const status = p.status && p.status !== "other" ? STATUS_LABELS[p.status].toLowerCase() : null;
  const studying = p.status === "student" || p.status === "pupil";
  const study = currentOf(p.education, now);
  const work = currentOf(p.experience, now);
  const sentences: string[] = [];

  sentences.push(p.headline ? `${name} — ${p.headline}` : status ? `${name} — ${status}` : "");

  if (studying) {
    const course = p.status === "student" && study ? courseOf(study.start, now) : null;
    const detail = list([study?.field, course ? `${course}-kurs` : null]);
    const where = study ? `, ${study.school}${detail ? ` (${detail})` : ""}` : "";
    if (p.headline || where) sentences.push(`Statusı: ${status}${where}`);
  } else {
    if (p.headline && status) sentences.push(`Statusı: ${status}`);
    if (p.education.length) {
      const e = p.education[0];
      const span = years(e);
      sentences.push(`Bilimi: ${list([e.school, e.field])}${span ? ` (${span})` : ""}`);
    }
  }
  if (work) sentences.push(`Jumıs ornı: ${list([work.org, work.role])}`);

  const place = placeOf(p);
  if (place) sentences.push(`Jasaw ornı: ${place}`);

  const topics = p.topics.length ? `${p.topics.slice(0, 3).join(", ")} boyınsha ` : "";
  const sample = p.sample.length ? `, olardıń arasında: ${p.sample.slice(0, 3).join(", ")}` : "";
  const materials = `QollanUZ saytında ${topics}${p.published_count} material jazǵan`;

  // Kim ekani noma'lum bo'lsa, birinchi jumla — "… material jazǵan avtor".
  if (sentences[0]) sentences.push(`${materials}${sample}`);
  else sentences[0] = `${name} — ${materials} avtor${sample}`;
  if (p.skills.length) sentences.push(`Biliw tarawları: ${p.skills.join(", ")}`);
  const networks = NETWORKS.filter((n) => n.key !== "website" && p.links[n.key]).map((n) => n.label);
  if (networks.length) sentences.push(`Sociallıq tarmaqlar: ${networks.join(", ")}`);

  return sentences.map((s) => `${s}.`).join(" ");
}
