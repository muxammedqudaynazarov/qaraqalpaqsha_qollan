"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { BrowserLang } from "@/lib/content";
import { t } from "@/lib/i18n/kaa";

// Muharrir kodi faqat tugma bosilganda yuklanadi.
const PlaygroundModal = dynamic(() => import("@/components/playground/PlaygroundModal"), { ssr: false });

export function PlayIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>;
}

/** "Ózińiz sınap kóriń" (play ikonkasi) — xavfsiz JS oynasini ochadi (spec 5.8). */
export function TryItButton({ language, code, network }: { language: BrowserLang; code: string; network: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t.content.tryIt} title={t.content.tryIt}
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#9fd8cf] text-ink hover:bg-[#bfe7e0]">
        <PlayIcon />
      </button>
      {open && <PlaygroundModal language={language} code={code} network={network} onClose={() => setOpen(false)} />}
    </>
  );
}
