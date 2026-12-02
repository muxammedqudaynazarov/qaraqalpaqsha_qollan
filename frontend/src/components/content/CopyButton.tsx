"use client";

import { useState } from "react";
import { t } from "@/lib/i18n/kaa";

export function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="h-9 rounded-lg border border-[#2a3a52] px-3 text-[0.8125rem] text-[#e2e8f0] hover:bg-[#1e2b3f]"
    >
      {copied ? t.content.copied : t.content.copy}
    </button>
  );
}
