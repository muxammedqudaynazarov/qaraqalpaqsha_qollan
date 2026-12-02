"use client";

import { useState } from "react";
import { t } from "@/lib/i18n/kaa";

/** Kodni nusxalash: ikonka (ikki varaq), bosilganda belgi ✓ ga almashadi. */
export function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const label = copied ? t.content.copied : t.content.copy;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a3a52] text-[#e2e8f0] hover:bg-[#1e2b3f]"
    >
      {copied ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="8.5" y="8.5" width="11" height="12" rx="2" />
          <path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
        </svg>
      )}
    </button>
  );
}
