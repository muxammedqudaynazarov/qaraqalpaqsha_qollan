import { describe, expect, it } from "vitest";
import { isSandboxMessage } from "./messages";

describe("isSandboxMessage", () => {
  it("accepts console, error and done messages", () => {
    expect(isSandboxMessage({ kind: "log", level: "warn", text: "a" })).toBe(true);
    expect(isSandboxMessage({ kind: "error", text: "x" })).toBe(true);
    expect(isSandboxMessage({ kind: "done", text: "" })).toBe(true);
    expect(isSandboxMessage({ kind: "ready", text: "" })).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isSandboxMessage({ kind: "eval", text: "a" })).toBe(false);
    expect(isSandboxMessage({ kind: "log", text: 1 })).toBe(false);
    expect(isSandboxMessage({ kind: "log", level: "debug-html", text: "a" })).toBe(false);
    expect(isSandboxMessage(null)).toBe(false);
    expect(isSandboxMessage("log")).toBe(false);
  });
});
