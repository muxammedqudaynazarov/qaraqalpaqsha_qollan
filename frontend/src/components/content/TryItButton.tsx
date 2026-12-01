"use client";

import type { BrowserLang } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";

/** "Ózińiz sınap kóriń" — JS oynasini ochadi (Task 4 da ulanadi). */
export function TryItButton(props: { language: BrowserLang; code: string; network: boolean }) {
  void props;
  return (
    <button type="button" className="h-9 rounded-lg bg-[#9fd8cf] px-3 text-[13px] font-bold text-ink hover:bg-[#bfe7e0]">
      {t.content.tryIt}
    </button>
  );
}
