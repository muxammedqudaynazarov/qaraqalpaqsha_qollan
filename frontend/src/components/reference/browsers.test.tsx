import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BROWSERS, supportCell } from "@/lib/browsers";
import { t } from "@/lib/i18n/kaa";
import { CopyButton } from "../content/CopyButton";
import { BrowserSupportTable } from "./BrowserSupportTable";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("browser support", () => {
  it("uses the same browsers, in the same order, as the backend", () => {
    expect(BROWSERS.map((b) => b.key)).toEqual(["chrome", "edge", "firefox", "safari", "opera", "samsung", "android", "ios"]);
  });

  it("reads versions and levels", () => {
    expect(supportCell("1.0+")).toEqual({ kind: "yes", text: "1.0+" });
    expect(supportCell("partial")).toEqual({ kind: "partial", text: t.reference.support.partial });
  });

  it("shows the lowest supported version with a plus, and 1.0+ when no version is given", () => {
    expect(supportCell("12")).toEqual({ kind: "yes", text: "12+" });
    expect(supportCell("10.50")).toEqual({ kind: "yes", text: "10.50+" });
    expect(supportCell("full")).toEqual({ kind: "yes", text: "1.0+" });
    expect(supportCell("partial")).toEqual({ kind: "partial", text: t.reference.support.partial });
    expect(supportCell("none")).toEqual({ kind: "no", text: t.reference.support.none });
  });

  it("draws a table: browser names on top, versions below, in browser order", () => {
    const out = html(<BrowserSupportTable support={{ ios: "1.0+", chrome: "1.0+", opera: "none" }} icons={{ chrome: "/browsers/chrome.svg" }} />);

    expect(out).toContain("<table");
    expect(out.indexOf("Chrome")).toBeLessThan(out.indexOf("Opera"));
    expect(out.indexOf("Opera")).toBeLessThan(out.indexOf("iOS"));
    expect(out).not.toContain("Firefox");
    expect(out).toContain("1.0+");
    expect(out).toContain('src="/browsers/chrome.svg"');
    expect(out).toContain(">O<"); // ikonka fayli yo'q brauzer — bosh harf
  });
});

describe("CopyButton", () => {
  it("is an icon button labelled 'Kodtı nusqalaw'", () => {
    const out = html(<CopyButton code="x" />);
    expect(out).toContain(`aria-label="${t.content.copy}"`);
    expect(out).toContain("<svg");
    expect(t.content.copy).toBe("Kodtı nusqalaw");
  });
});

describe("TryItButton", () => {
  it("is a play icon button labelled for screen readers", async () => {
    const { TryItButton } = await import("../content/TryItButton");
    const out = html(<TryItButton language="html" code="<p>x</p>" network={false} />);
    expect(out).toContain(`aria-label="${t.content.tryIt}"`);
    expect(out).toContain("<svg");
    expect(out).not.toContain(`>${t.content.tryIt}<`);
  });
});
