/** Saytning xavfsizlik sarlavhalari (spec 5.8). */

const join = (directives: string[]) => directives.join("; ");

/** Asosiy sahifalar: skriptlar faqat so'rov nonce'i bilan; boshqa saytlar bizni iframe'ga ololmaydi. */
export function buildCsp(nonce: string, { dev }: { dev: boolean }): string {
  return join([
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    // Shiki va CodeMirror inline style ishlatadi; style skript bajara olmaydi.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "frame-src 'self'",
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
