import "server-only";
import { api } from "./api";
import type { Settings } from "./types";

/** Sozlamalar layout uchun: backend ishlamasa ham sayt ochilaveradi. */
export async function safeSettings(): Promise<Settings | null> {
  try {
    return await api.settings();
  } catch {
    return null;
  }
}

export const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";
