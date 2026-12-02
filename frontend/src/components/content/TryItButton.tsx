"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { BrowserLang } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";

// Muharrir kodi faqat tugma bosilganda yuklanadi.
const PlaygroundModal = dynamic(() => import("@/components/playground/PlaygroundModal"), { ssr: false });

/** "Ózińiz sınap kóriń" — xavfsiz JS oynasini ochadi (spec 5.8). */
export function TryItButton({ language, code, network }: { language: BrowserLang; code: string; network: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-9 rounded-lg bg-[#9fd8cf] px-3 text-[0.8125rem] font-bold text-ink hover:bg-[#bfe7e0]">
        {t.content.tryIt}
      </button>
      {open && <PlaygroundModal language={language} code={code} network={network} onClose={() => setOpen(false)} />}
    </>
  );
}
