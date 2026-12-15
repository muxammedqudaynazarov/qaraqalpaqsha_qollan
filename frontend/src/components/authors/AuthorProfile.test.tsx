import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import type { AuthorDetail } from "@/lib/types";
import { ProfileAside, ProfileHeader, ProfileTimeline } from "./AuthorProfile";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const p = t.authors.profile;
const now = new Date("2026-12-15T10:00:00Z");

const author: AuthorDetail = {
  slug: "kuanish", name: "Barlıqbaev Kuanish", avatar_url: null, bio: "Men HTML-di jaqsı kóremen.",
  headline: "Frontend programmist", status: "student", city: "Nókis", region: "Qaraqalpaqstan", country: null,
  education: [{ school: "QMU", field: "Informatika", start: 2023, end: null }],
  experience: [{ org: "IT Park", role: "stajyor", start: 2025, end: null }, { org: "Kurs", role: null, start: 2020, end: 2022 }],
  skills: ["HTML", "CSS"], email: "k@example.com", phone: "+998 90 123 45 67",
  links: { website: "https://k.uz", github: "https://github.com/k", telegram: "https://t.me/k" },
  cover_url: null, published_count: 7, topics: ["HTML"], sample: ["<table>"],
  created_at: "2026-12-02T10:00:00+00:00", updated_at: "2026-12-15T10:00:00+00:00",
  articles: [], lessons: [], reference_entries: [], recipes: [], tasks: [],
};

describe("ProfileHeader", () => {
  it("shows who the author is, where, and their networks as identity links", () => {
    const out = html(<ProfileHeader author={author} />);
    expect(out).toContain("<h1");
    expect(out).toContain("Barlıqbaev Kuanish");
    expect(out).toContain("Frontend programmist");
    expect(out).toContain("Student");
    expect(out).toContain("Nókis, Qaraqalpaqstan");
    // Tarmoqlar tartibi: Telegram, GitHub, keyin sayt; rel="me" — bu sahifa egasiniki.
    expect(out.indexOf("Telegram")).toBeLessThan(out.indexOf("GitHub"));
    expect(out.indexOf("GitHub")).toBeLessThan(out.indexOf("https://k.uz"));
    expect(out).toContain('href="https://t.me/k" rel="me noopener noreferrer nofollow" target="_blank"');
  });

  it("uses the uploaded cover when there is one", () => {
    expect(html(<ProfileHeader author={{ ...author, cover_url: "https://api.qollan.uz/storage/c.jpg" }} />)).toContain("https://api.qollan.uz/storage/c.jpg");
  });
});

describe("ProfileTimeline", () => {
  it("lists education with the current study year and experience with years", () => {
    const out = html(<ProfileTimeline title={p.education} items={author.education.map((e) => ({ title: e.school, detail: e.field, start: e.start, end: e.end }))} now={now} current={(i) => (i === 0 ? "4-kurs" : null)} />);
    expect(out).toContain("<h2");
    expect(out).toContain("QMU");
    expect(out).toContain("Informatika");
    expect(out).toContain("4-kurs");
    expect(out).toContain(`2023 – ${p.present}`);
  });

  it("renders nothing for an empty list", () => {
    expect(html(<ProfileTimeline title={p.education} items={[]} now={now} />)).toBe("");
  });
});

describe("ProfileAside", () => {
  it("shows the ready-made summary, skills and public contacts", () => {
    const out = html(<ProfileAside author={author} summary="Barlıqbaev Kuanish — Frontend programmist." now={now} />);
    expect(out).toContain(p.summary);
    expect(out).toContain("Barlıqbaev Kuanish — Frontend programmist.");
    expect(out).toContain("QMU");
    expect(out).toContain("4-kurs");
    expect(out).toContain("IT Park");
    expect(out).toContain(">HTML<");
    expect(out).toContain('href="mailto:k@example.com"');
    expect(out).toContain('href="tel:+998901234567"');
    expect(out).toContain(p.since(2026));
  });
});
