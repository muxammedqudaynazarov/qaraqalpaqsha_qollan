import { describe, expect, it } from "vitest";
import { LOOP_LIMIT_MESSAGE, protectLoops } from "./loopProtect";

const run = (code: string) => new Function(code)();

describe("protectLoops", () => {
  it("stops an infinite while loop after the limit", () => {
    const started = Date.now();
    expect(() => run(protectLoops("while (true) {}", 50))).toThrow(LOOP_LIMIT_MESSAGE);
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it("guards for, do-while and brace-less loop bodies", () => {
    expect(() => run(protectLoops("for (;;) ;", 30))).toThrow(LOOP_LIMIT_MESSAGE);
    expect(() => run(protectLoops("do {} while (true)", 30))).toThrow(LOOP_LIMIT_MESSAGE);
    expect(() => run(protectLoops("if (true) while (true) {}", 30))).toThrow(LOOP_LIMIT_MESSAGE);
  });

  it("keeps normal loops, labels and results unchanged", () => {
    const code = "let s = 0; outer: for (let i = 0; i < 10; i++) { for (let j = 0; j < 10; j++) { if (j === 5) continue outer; s++; } } return s;";
    expect(run(protectLoops(code, 1000))).toBe(50);
  });

  it("returns the original code when it does not parse", () => {
    expect(protectLoops("while (", 50)).toBe("while (");
  });
});
