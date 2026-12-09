import "server-only";
import { BROWSERS, type BrowserKey } from "./browsers";
import { publicIcons } from "./publicIcons";

/** `public/browsers/{chrome,edge,…}.svg|png` — jadvalda brauzer logotiplari (bo'lmasa bosh harf). */
export function browserIcons(): Partial<Record<BrowserKey, string>> {
  return publicIcons("browsers", BROWSERS.map((b) => b.key));
}
