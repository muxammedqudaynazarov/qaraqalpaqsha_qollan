// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { CourseCard } from "./CourseCard";

afterEach(cleanup);

const course = { slug: "html-tiykarlari", title: "HTML tiykarları", description: "Birinshi bet", level: "baslawshi", language: { slug: "html", name: "HTML" }, lessons_count: 12 };

describe("CourseCard", () => {
  it("shows the cover image when the course has one", () => {
    const { container } = render(<CourseCard course={{ ...course, cover_url: "https://qollan.uz/storage/media/kurs.webp" }} />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://qollan.uz/storage/media/kurs.webp");
    expect(screen.getByRole("link", { name: "HTML tiykarları" }).getAttribute("href")).toBe("/tutorials/html-tiykarlari");
    expect(screen.getByText(t.language.lessonsCount(12), { exact: false })).toBeTruthy();
  });

  it("draws a calm placeholder with the language name when there is no cover", () => {
    const { container } = render(<CourseCard course={{ ...course, cover_url: null }} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("HTML")).toBeTruthy();
  });
});
