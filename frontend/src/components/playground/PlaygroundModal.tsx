"use client";

import { useEffect, useRef } from "react";
import { t } from "@/lib/i18n/kaa";
import type { SandboxLanguage } from "@/lib/sandbox/document";
import { Playground } from "./Playground";

export default function PlaygroundModal(props: { language: SandboxLanguage; code: string; network: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={props.onClose}
      aria-label={t.playground.title}
      className="m-auto w-[min(1100px,96vw)] rounded-2xl border border-line p-0 backdrop:bg-ink/60"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-lg font-bold">{t.playground.title}</h2>
        <button type="button" onClick={() => dialog.current?.close()} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-surface">
          {t.playground.close}
        </button>
      </div>
      <div className="p-5">
        <Playground language={props.language} initialCode={props.code} network={props.network} />
      </div>
    </dialog>
  );
}
