import { describe, expect, it } from "vitest";
import { displayName, initials, languageMark, tintFor, TINTS } from "./display";

describe("displayName", () => {
  it("turns ALL-CAPS names into normal case with Karakalpak letters", () => {
    expect(displayName("ABILKASÍMOV QUDAYBERGEN ABILKASÍM ULÍ")).toBe("Abilkasımov Qudaybergen Abilkasım Ulı");
    expect(displayName("BAZARBAEVA GULNARA TOLÍBAY QÍZÍ")).toBe("Bazarbaeva Gulnara Tolıbay Qızı");
    expect(displayName("JUMAMURATOVA ALTINAY-ADILXANOVNA")).toBe("Jumamuratova Altinay-Adilxanovna");
  });

  it("leaves names that already have lower-case letters alone", () => {
    expect(displayName("Ájiniyaz Admin")).toBe("Ájiniyaz Admin");
    expect(displayName("ali")).toBe("ali");
  });
});

describe("initials", () => {
  it("takes the first letters of the first two words", () => {
    expect(initials("Barlıqbaev Kuanish Muratbek")).toBe("BK");
    expect(initials("ÁJINIYAZ")).toBe("Á");
    expect(initials("  ")).toBe("?");
  });
});

describe("tintFor", () => {
  it("picks the same calm tint for the same key", () => {
    expect(tintFor("Frontend")).toEqual(tintFor("Frontend"));
    expect(TINTS).toContainEqual(tintFor("Bazalar"));
  });
});

describe("languageMark", () => {
  it("gives every language a short code-like mark", () => {
    expect(languageMark("javascript", "JavaScript")).toBe("JS");
    expect(languageMark("cpp", "C++")).toBe("C++");
    expect(languageMark("python", "Python")).toBe("Py");
    expect(languageMark("kotlin", "Kotlin")).toBe("Ko");
  });

  it("uses a symbol where the short name would just repeat the language name", () => {
    expect(languageMark("html", "HTML")).toBe("</>");
    expect(languageMark("css", "CSS")).toBe("{ }");
    expect(languageMark("php", "PHP")).toBe("<?");
  });
});
