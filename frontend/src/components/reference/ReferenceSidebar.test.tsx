// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import type { ReferenceIndex } from "@/lib/types";
import { ReferenceSidebar } from "./ReferenceSidebar";

afterEach(cleanup);

const index: ReferenceIndex = {
  language: { slug: "html", name: "HTML" },
  groups: [{
    slug: "tegler", title: "HTML tegleri", entries: [
      { slug: "a", title: "<a>", summary: "Silteme", children: [
        { slug: "href", title: "href", summary: null },
        { slug: "hreflang", title: "hreflang", summary: null },
      ] },
      { slug: "img", title: "<img>", summary: "Súwret", children: [{ slug: "src", title: "src", summary: null }] },
      { slug: "p", title: "<p>", summary: "Abzac", children: [] },
    ],
  }],
};

const toggle = (tag: string) => screen.getByRole("button", { name: t.reference.toggleAttributes(tag) });

describe("ReferenceSidebar", () => {
  it("lists every tag of every group", () => {
    render(<ReferenceSidebar index={index} />);
    expect(screen.getByText("HTML tegleri")).toBeTruthy();
    for (const tag of ["<a>", "<img>", "<p>"]) expect(screen.getByRole("link", { name: tag })).toBeTruthy();
  });

  it("shows an accordion toggle only for tags with attributes, closed by default", () => {
    render(<ReferenceSidebar index={index} />);
    expect(toggle("<a>").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: t.reference.toggleAttributes("<p>") })).toBeNull();
    expect(screen.queryByRole("link", { name: "href" })).toBeNull();
  });

  it("opens the current tag's attributes and marks the current page", () => {
    render(<ReferenceSidebar index={index} current={{ entry: "a", attribute: "href" }} />);

    expect(toggle("<a>").getAttribute("aria-expanded")).toBe("true");
    const href = screen.getByRole("link", { name: "href" });
    expect(href.getAttribute("href")).toBe("/reference/html/a/href");
    expect(href.getAttribute("aria-current")).toBe("page");
    expect(toggle("<img>").getAttribute("aria-expanded")).toBe("false");
  });

  it("opens and closes a tag when its toggle is clicked", () => {
    render(<ReferenceSidebar index={index} current={{ entry: "a" }} />);

    fireEvent.click(toggle("<img>"));
    expect(screen.getByRole("link", { name: "src" }).getAttribute("href")).toBe("/reference/html/img/src");
    fireEvent.click(toggle("<a>"));
    expect(screen.queryByRole("link", { name: "href" })).toBeNull();
  });

  it("filters tags and attributes, opening tags whose attributes match", () => {
    render(<ReferenceSidebar index={index} />);
    fireEvent.change(screen.getByLabelText(t.reference.filterLabel), { target: { value: "hrefl" } });

    const nav = screen.getByRole("navigation");
    expect(within(nav).getByRole("link", { name: "hreflang" })).toBeTruthy();
    expect(within(nav).queryByRole("link", { name: "href" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "<img>" })).toBeNull();
    expect(within(nav).getByRole("link", { name: "<a>" })).toBeTruthy();
  });
});
