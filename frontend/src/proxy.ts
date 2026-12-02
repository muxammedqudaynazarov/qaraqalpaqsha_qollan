import { NextResponse, type NextRequest } from "next/server";
import { buildCsp } from "@/lib/security";

/** Har so'rovga yangi nonce va CSP (Next.js o'z skriptlariga nonce'ni o'zi qo'yadi). */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, { dev: process.env.NODE_ENV === "development", apiOrigin: process.env.PUBLIC_API_URL });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // /sandbox o'z CSP'si bilan; statik fayllar va revalidate API'ga nonce kerak emas.
  matcher: [{ source: "/((?!api|sandbox|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)" }],
};
