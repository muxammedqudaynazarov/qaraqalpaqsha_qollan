import { describe, expect, it } from "vitest";
import { authorSummary, courseOf, currentOf, placeOf, type AuthorProfile } from "./authorProfile";

const dec2026 = new Date("2026-12-15T10:00:00Z");
const mar2027 = new Date("2027-03-01T10:00:00Z");

const kuanish: AuthorProfile = {
  name: "Barlıqbaev Kuanish Muratbek ulı",
  headline: "Frontend programmist, HTML muǵallimi",
  status: "student",
  city: "Nókis qalası",
  region: "Qaraqalpaqstan Respublikası",
  country: "Ózbekstan",
  education: [{ school: "Qaraqalpaq mámleketlik universiteti", field: "Informatika", start: 2023, end: null }],
  experience: [{ org: "IT Park Nókis", role: "stajyor", start: 2025, end: null }],
  skills: ["HTML", "CSS", "JavaScript"],
  email: null,
  phone: null,
  links: { telegram: "https://t.me/k", instagram: "https://instagram.com/k", github: "https://github.com/k" },
};

describe("courseOf", () => {
  it("counts the study year from the start year, switching in September", () => {
    expect(courseOf(2023, dec2026)).toBe(4);
    expect(courseOf(2023, mar2027)).toBe(4);
    expect(courseOf(2026, dec2026)).toBe(1);
  });

  it("gives nothing for a missing, future or implausible start", () => {
    expect(courseOf(null, dec2026)).toBeNull();
    expect(courseOf(2027, dec2026)).toBeNull();
    expect(courseOf(2015, dec2026)).toBeNull();
  });
});

describe("profile helpers", () => {
  it("finds the current entry and joins the place", () => {
    expect(currentOf([{ end: 2020 }, { end: null }], dec2026)).toEqual({ end: null });
    expect(currentOf([{ end: 2026 }], dec2026)).toBeUndefined();
    expect(currentOf([{ end: 2028 }], dec2026)).toEqual({ end: 2028 });
    expect(placeOf({ city: "Nókis", region: null, country: "Ózbekstan" })).toBe("Nókis, Ózbekstan");
    expect(placeOf({ city: null, region: null, country: null })).toBeNull();
  });
});

describe("authorSummary — ready text for search engines and AI", () => {
  it("states every filled fact in plain sentences", () => {
    expect(authorSummary({ ...kuanish, published_count: 7, topics: ["HTML"], sample: ["<caption>", "<tfoot>", "<tbody>", "<thead>"] }, dec2026)).toBe(
      "Barlıqbaev Kuanish Muratbek ulı — Frontend programmist, HTML muǵallimi. " +
      "Statusı: student, Qaraqalpaq mámleketlik universiteti (Informatika, 4-kurs). " +
      "Jumıs ornı: IT Park Nókis, stajyor. " +
      "Jasaw ornı: Nókis qalası, Qaraqalpaqstan Respublikası, Ózbekstan. " +
      "QollanUZ saytında HTML boyınsha 7 material jazǵan, olardıń arasında: <caption>, <tfoot>, <tbody>. " +
      "Biliw tarawları: HTML, CSS, JavaScript. " +
      "Sociallıq tarmaqlar: Telegram, Instagram, GitHub.",
    );
  });

  it("falls back to a short line when only the name is known", () => {
    const empty: AuthorProfile = { name: "Ali", headline: null, status: null, city: null, region: null, country: null, education: [], experience: [], skills: [], email: null, phone: null, links: {} };
    expect(authorSummary({ ...empty, published_count: 2, topics: [], sample: [] }, dec2026)).toBe("Ali — QollanUZ saytında 2 material jazǵan avtor.");
  });

  it("describes a finished degree and a teacher's workplace", () => {
    const teacher: AuthorProfile = {
      ...kuanish, name: "Gúlnara", headline: null, status: "teacher",
      education: [{ school: "QMU", field: "Matematika", start: 2010, end: 2014 }],
      experience: [{ org: "12-mektep", role: null, start: 2015, end: null }],
      skills: [], links: {}, city: null, region: null, country: null,
    };
    expect(authorSummary({ ...teacher, published_count: 1, topics: [], sample: [] }, dec2026)).toBe(
      "Gúlnara — oqıtıwshı. Bilimi: QMU, Matematika (2010–2014). Jumıs ornı: 12-mektep. QollanUZ saytında 1 material jazǵan.",
    );
  });
});
