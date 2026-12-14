import { t } from "@/lib/i18n/kaa";

/** "Brauzerlerde qollap-quwatlanıwı" jadvali ustunlari — backend `ContentType::BROWSERS` bilan bir xil tartib. */
export const BROWSERS = [
  { key: "chrome", name: "Chrome" },
  { key: "edge", name: "Edge" },
  { key: "firefox", name: "Firefox" },
  { key: "safari", name: "Safari" },
  { key: "opera", name: "Opera" },
  { key: "samsung", name: "Samsung Internet" },
  { key: "android", name: "Android" },
  { key: "ios", name: "iOS" },
] as const;

export type BrowserKey = (typeof BROWSERS)[number]["key"];

export type SupportCell = { kind: "yes" | "partial" | "no"; text: string };

/** Faqat raqamli versiya ("12", "10.50") — oxiriga "+" qo'shiladi (eng past qo'llab-quvvatlanadigan versiya). */
const BARE_VERSION = /^\d{1,3}(\.\d{1,3}){0,2}$/;
export const withPlus = (version: string) => (BARE_VERSION.test(version) ? `${version}+` : version);

/** Qiymat: versiya ("1.0+", "12") yoki daraja (full | partial | none). Versiyasiz "bar" — 1.0+ (htmlbook kabi). */
export function supportCell(value: string): SupportCell {
  if (value === "none") return { kind: "no", text: t.reference.support.none };
  if (value === "partial") return { kind: "partial", text: t.reference.support.partial };
  if (value === "full") return { kind: "yes", text: "1.0+" };
  return { kind: "yes", text: withPlus(value) };
}
