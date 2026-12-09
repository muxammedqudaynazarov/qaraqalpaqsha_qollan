import { describe, expect, it } from "vitest";
import { htmlToText, wordDiff } from "./diff";

describe("htmlToText", () => {
  it("keeps paragraphs and list items on their own lines and decodes entities", () => {
    expect(htmlToText("<h2>Kirispe</h2><p>Sálem &amp; dúnya&nbsp;!</p><ul><li>a</li><li>b &lt;p&gt;</li></ul>")).toBe("Kirispe\nSálem & dúnya !\na\nb <p>");
    expect(htmlToText("<p>bir<br>eki</p>")).toBe("bir\neki");
    expect(htmlToText(null)).toBe("");
  });
});

describe("wordDiff", () => {
  it("marks removed and added words", () => {
    const parts = wordDiff("Eski tekst bar", "Jańa tekst bar");
    expect(parts.filter((p) => p.removed).map((p) => p.value.trim())).toEqual(["Eski"]);
    expect(parts.filter((p) => p.added).map((p) => p.value.trim())).toEqual(["Jańa"]);
    expect(parts.map((p) => (p.removed ? "" : p.value)).join("")).toBe("Jańa tekst bar");
  });
});
