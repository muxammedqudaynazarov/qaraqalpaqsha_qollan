import { describe, expect, it } from "vitest";
import { buildCsp, sandboxCsp, STATIC_SECURITY_HEADERS } from "./security";

describe("site CSP", () => {
  it("allows scripts only with the request nonce", () => {
    const csp = buildCsp("abc123", { dev: false });

    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-src 'self'");
  });

  it("lets the admin panel reach the API and Turnstile", () => {
    const csp = buildCsp("n", { dev: false, apiOrigin: "https://api.qollan.uz" });

    expect(csp).toContain("connect-src 'self' https://api.qollan.uz https://challenges.cloudflare.com");
    expect(csp).toContain("frame-src 'self' https://challenges.cloudflare.com");
  });

  it("shows uploaded images from the API origin even when it is plain http (local development)", () => {
    expect(buildCsp("n", { dev: true, apiOrigin: "http://localhost:8000" })).toContain("img-src 'self' data: blob: https: http://localhost:8000");
  });

  it("ignores an API origin that is not a URL", () => {
    expect(buildCsp("n", { dev: false, apiOrigin: "javascript:alert(1)" })).not.toContain("javascript:");
    expect(buildCsp("n", { dev: false, apiOrigin: "https://api.qollan.uz/path?x" })).toContain("https://api.qollan.uz https://challenges");
  });

  it("adds unsafe-eval only in development", () => {
    expect(buildCsp("n", { dev: true })).toContain("'unsafe-eval'");
  });
});

describe("sandbox CSP", () => {
  it("blocks the network unless the block asks for it", () => {
    expect(sandboxCsp(false)).toContain("connect-src 'none'");
    expect(sandboxCsp(true)).toContain("connect-src https:");
    expect(sandboxCsp(false)).toContain("default-src 'none'");
    expect(sandboxCsp(false)).toContain("frame-ancestors 'self'");
  });
});

describe("static headers", () => {
  it("sets the standard hardening headers", () => {
    const headers = Object.fromEntries(STATIC_SECURITY_HEADERS.map((h) => [h.key, h.value]));

    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["Strict-Transport-Security"]).toContain("max-age=");
  });
});
