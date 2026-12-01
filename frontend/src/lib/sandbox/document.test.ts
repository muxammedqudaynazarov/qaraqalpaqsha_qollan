import { describe, expect, it } from "vitest";
import { buildSandboxDocument, SANDBOX_ATTRS } from "./document";

const csp = (doc: string) => /Content-Security-Policy" content="([^"]+)"/.exec(doc)?.[1] ?? "";

describe("buildSandboxDocument", () => {
  it("blocks network access by default", () => {
    const doc = buildSandboxDocument({ language: "javascript", code: "console.log(1)", network: false });

    expect(csp(doc)).toContain("connect-src 'none'");
    expect(csp(doc)).toContain("default-src 'none'");
  });

  it("allows only https requests when the block asks for network", () => {
    expect(csp(buildSandboxDocument({ language: "javascript", code: "", network: true }))).toContain("connect-src https:");
  });

  it("puts the CSP and the console bridge before any user code", () => {
    const doc = buildSandboxDocument({ language: "html", code: "<!DOCTYPE html><html><head><script>alert(1)</script></head></html>", network: false });

    expect(doc.indexOf("Content-Security-Policy")).toBeLessThan(doc.indexOf("alert(1)"));
    expect(doc.indexOf("parent.postMessage")).toBeLessThan(doc.indexOf("alert(1)"));
    expect(doc.match(/<!doctype/gi)).toHaveLength(1);
  });

  it("cannot be broken out of with a closing script or style tag", () => {
    const js = buildSandboxDocument({ language: "javascript", code: 'const s = "</script><img src=x onerror=alert(1)>";', network: false });
    const css = buildSandboxDocument({ language: "css", code: "p{}</style><script>alert(1)</script>", network: false });

    expect(js).not.toContain('"</script><img');
    expect(css).not.toContain("</style><script>alert(1)");
  });

  it("protects loops inside JavaScript and inline HTML scripts", () => {
    expect(buildSandboxDocument({ language: "javascript", code: "while(true){}", network: false })).toContain("Date.now()");
    expect(buildSandboxDocument({ language: "html", code: "<script>while(true){}</script>", network: false })).toContain("Date.now()");
  });

  it("never grants same-origin or top navigation to the iframe", () => {
    expect(SANDBOX_ATTRS.sandbox).toBe("allow-scripts");
  });
});
