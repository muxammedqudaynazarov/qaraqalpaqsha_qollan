import { renderToReadableStream } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n/kaa";
import type { ReferenceEntry, ReferenceIndex } from "@/lib/types";

vi.mock("server-only", () => ({}));

const index: ReferenceIndex = {
  language: { slug: "html", name: "HTML" },
  groups: [{ slug: "tegler", title: "HTML tegleri", entries: [
    { slug: "a", title: "<a>", summary: null, children: [] },
    { slug: "blockquote", title: "<blockquote>", summary: null, children: [] },
  ] }],
};

const entry: ReferenceEntry = {
  slug: "blockquote", title: "<blockquote>", summary: "Citata", syntax: null, body_html: "<p>Mátin</p>",
  browser_support: null, group: { slug: "tegler", title: "HTML tegleri" }, language: { slug: "html", name: "HTML" },
  parent: null, attributes: [], related: [], authors: [],
  prev: { slug: "a", title: "<a>" }, next: null,
};

describe("ReferenceEntryView", () => {
  it("has no previous/next blocks — the sidebar is the navigation", async () => {
    const { ReferenceEntryView } = await import("./ReferenceEntryView");
    const stream = await renderToReadableStream(await ReferenceEntryView({ entry, index }));
    await stream.allReady;
    const out = await new Response(stream).text();

    expect(out).toContain("Mátin");
    expect(out).not.toContain(t.content.prev);
    expect(out).not.toContain(t.content.next);
  });
});
