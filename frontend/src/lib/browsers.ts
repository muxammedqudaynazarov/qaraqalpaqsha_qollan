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

/** Qiymat: versiya ("1.0+", "12") yoki daraja (full | partial | none). */
export function supportCell(value: string): SupportCell {
  if (value === "none") return { kind: "no", text: t.reference.support.none };
  if (value === "partial") return { kind: "partial", text: t.reference.support.partial };
  if (value === "full") return { kind: "yes", text: t.reference.support.full };
  return { kind: "yes", text: value };
}
