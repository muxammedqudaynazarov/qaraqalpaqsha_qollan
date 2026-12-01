export type SandboxMessage = { kind: "ready" | "log" | "error" | "done"; level?: "log" | "info" | "warn" | "error"; text: string };

const KINDS = new Set(["ready", "log", "error", "done"]);
const LEVELS = new Set(["log", "info", "warn", "error"]);

/** iframe'dan kelgan xabar sxemasini tekshiradi; boshqa har qanday ma'lumot rad etiladi. */
export function isSandboxMessage(data: unknown): data is SandboxMessage {
  if (typeof data !== "object" || data === null) return false;
  const m = data as Record<string, unknown>;

  return KINDS.has(m.kind as string)
    && typeof m.text === "string"
    && (m.level === undefined || LEVELS.has(m.level as string));
}
