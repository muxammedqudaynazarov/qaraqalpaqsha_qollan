/** Kirgandan keyin qaytiladigan joy: faqat panel (/dashboard) sahifalari (backend OAuthController bilan bir xil qoida). */
const NEXT = /^\/dashboard(\/[A-Za-z0-9_-]+)*$/;

export function safeNext(next: string | null | undefined): string | null {
  return next && NEXT.test(next) ? next : null;
}
