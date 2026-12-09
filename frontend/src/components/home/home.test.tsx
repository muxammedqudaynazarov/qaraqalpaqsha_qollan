// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import type { Language } from "@/lib/types";
import { LanguageExplorer } from "./LanguageExplorer";
import { TaskCard } from "./TaskCard";

afterEach(cleanup);

const stats = (lessons: number, entries: number) => ({ courses: lessons ? 1 : 0, lessons, reference_entries: entries, attributes: 0 });
const languages: Language[] = [
  { slug: "html", name: "HTML", short_description: "Web-betlerdiń strukturası", category_label: "Frontend", sample_snippet: "<p>Sálem!</p>", stats: stats(12, 48) },
  { slug: "python", name: "Python", short_description: "Ańsat sintaksis", category_label: "Ulıwma", sample_snippet: 'print("Sálem!")', stats: stats(0, 0) },
];

describe("LanguageExplorer", () => {
  it("shows one tab per language with the first one open", () => {
    render(<LanguageExplorer languages={languages} />);
    const tabs = screen.getAllByRole("tab");

    expect(tabs.map((tab) => tab.textContent)).toEqual([expect.stringContaining("HTML"), expect.stringContaining("Python")]);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("<p>Sálem!</p>")).toBeTruthy();
    expect(within(panel).getByText(t.language.lessonsCount(12))).toBeTruthy();
    expect(within(panel).getByRole("link", { name: t.home.startTutorial }).getAttribute("href")).toBe("/languages/html");
    expect(within(panel).getByRole("link", { name: t.home.openReference }).getAttribute("href")).toBe("/reference/html");
  });

  it("switches language on click and with arrow keys", () => {
    render(<LanguageExplorer languages={languages} />);
    fireEvent.click(screen.getAllByRole("tab")[1]);
    expect(within(screen.getByRole("tabpanel")).getByText('print("Sálem!")')).toBeTruthy();

    fireEvent.keyDown(screen.getAllByRole("tab")[1], { key: "ArrowUp" });
    expect(screen.getAllByRole("tab")[0].getAttribute("aria-selected")).toBe("true");
  });

  it("keeps every language link in the page for search engines", () => {
    const { container } = render(<LanguageExplorer languages={languages} />);
    expect(container.querySelector('a[href="/languages/python"]')).not.toBeNull();
  });
});

describe("TaskCard", () => {
  it("shows the difficulty, title and language of a task", () => {
    render(<TaskCard task={{ slug: "birinshi", title: "Birinshi bet", difficulty: "ansat", language: { slug: "html", name: "HTML" } }} />);
    expect(screen.getByRole("link", { name: /Birinshi bet/ }).getAttribute("href")).toBe("/practice/birinshi");
    expect(screen.getByText(t.difficulty.ansat)).toBeTruthy();
    expect(screen.getByText("HTML")).toBeTruthy();
  });
});
