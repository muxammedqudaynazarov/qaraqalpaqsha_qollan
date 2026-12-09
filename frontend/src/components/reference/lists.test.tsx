// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import type { Language, ReferenceIndex } from "@/lib/types";
import { ReferenceIndexList } from "./ReferenceIndexList";
import { ReferenceLanguageList } from "./ReferenceLanguageList";

afterEach(cleanup);

describe("ReferenceLanguageList", () => {
  it("lists only languages that have reference entries, with their counts", () => {
    const langs: Language[] = [
      { slug: "html", name: "HTML", short_description: "Web", category_label: "Frontend", sample_snippet: null, stats: { courses: 1, lessons: 4, reference_entries: 48, attributes: 120 } },
      { slug: "go", name: "Go", short_description: null, category_label: null, sample_snippet: null, stats: { courses: 0, lessons: 0, reference_entries: 0, attributes: 0 } },
    ];
    render(<ReferenceLanguageList languages={langs} />);

    expect(screen.getByRole("link", { name: /HTML/ }).getAttribute("href")).toBe("/reference/html");
    expect(screen.queryByRole("link", { name: /Go/ })).toBeNull();
    expect(screen.getByText(t.language.entriesCount(48))).toBeTruthy();
    expect(screen.getByText(t.reference.attributesCount(120))).toBeTruthy();
  });
});

const index: ReferenceIndex = {
  language: { slug: "html", name: "HTML" },
  groups: [{ slug: "tegler", title: "HTML tegleri", entries: [
    { slug: "a", title: "<a>", summary: "Gipersilteme", children: [{ slug: "href", title: "href", summary: null }] },
    { slug: "abbr", title: "<abbr>", summary: "Qısqartpa", children: [] },
    { slug: "div", title: "<div>", summary: "Bloklıq element", children: [] },
  ] }],
};

describe("ReferenceIndexList", () => {
  it("offers a jump link for each first letter present", () => {
    render(<ReferenceIndexList index={index} />);
    const nav = screen.getByRole("navigation", { name: t.reference.letters });
    expect(within(nav).getAllByRole("link").map((l) => l.textContent)).toEqual(["A", "D"]);
  });

  it("shows tags with their summaries and attribute counts, and filters them", () => {
    render(<ReferenceIndexList index={index} />);
    expect(screen.getByRole("link", { name: /<a>/ }).getAttribute("href")).toBe("/reference/html/a");
    expect(screen.getByText(t.reference.attributesCount(1))).toBeTruthy();

    fireEvent.change(screen.getByLabelText(t.reference.filterLabel), { target: { value: "blok" } });
    expect(screen.queryByRole("link", { name: /<a>/ })).toBeNull();
    expect(screen.getByRole("link", { name: /<div>/ })).toBeTruthy();
  });
});
