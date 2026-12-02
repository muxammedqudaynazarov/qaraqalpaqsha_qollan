import "server-only";

/** Brauzer murojaat qiladigan ochiq API manzili (runtime env; build vaqtiga bog'liq emas). */
export function publicApiUrl(): string {
  return (process.env.PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
}
