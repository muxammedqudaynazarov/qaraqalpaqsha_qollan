/** Saytning xavfsizlik sarlavhalari (spec 5.8). */

const join = (directives: string[]) => directives.join("; ");

const TURNSTILE = "https://challenges.cloudflare.com";

/** Faqat `scheme://host[:port]` (yaroqsiz qiymat CSP'ga tushmaydi). */
function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.origin : null;
  } catch {
    return null;
  }
}

/**
 * Asosiy sahifalar: skriptlar faqat so'rov nonce'i bilan; boshqa saytlar bizni iframe'ga ololmaydi.
 * `apiOrigin` — admin panel brauzerdan murojaat qiladigan API (spec 11), Turnstile — ro'yxatdan o'tish.
 */
export function buildCsp(nonce: string, { dev, apiOrigin }: { dev: boolean; apiOrigin?: string }): string {
  const api = originOf(apiOrigin);
  const connect = ["'self'", ...(api ? [api] : []), TURNSTILE, ...(dev ? ["ws:"] : [])].join(" ");

  return join([
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    // Shiki va CodeMirror inline style ishlatadi; style skript bajara olmaydi.
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https:${api ? ` ${api}` : ""}`,
    "font-src 'self' data:",
    `connect-src ${connect}`,
    `frame-src 'self' ${TURNSTILE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ]);
}

/** `/sandbox` sahifasi: foydalanuvchi kodi shu yerda, alohida va qattiq CSP bilan ishlaydi. */
export function sandboxCsp(network: boolean): string {
  return join([
    "default-src 'none'",
    "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "font-src data:",
    network ? "connect-src https:" : "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'self'",
  ]);
}

export const STATIC_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];
