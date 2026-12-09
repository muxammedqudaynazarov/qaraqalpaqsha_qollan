import "server-only";
import { publicIcons } from "./publicIcons";

export const AUTH_PROVIDERS = ["google", "yandex", "github"] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

/** `public/auth/{google,yandex,github}.svg|png` — kirish tugmalaridagi xizmat logotiplari. */
export function authIcons(): Partial<Record<AuthProvider, string>> {
  return publicIcons("auth", AUTH_PROVIDERS);
}
