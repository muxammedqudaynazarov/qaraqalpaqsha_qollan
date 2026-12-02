"use client";

import { t } from "@/lib/i18n/kaa";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto max-w-[720px] px-5 py-24 text-center">
      <h1 className="text-3xl font-extrabold">{t.errors.unavailableTitle}</h1>
      <p className="mt-3 text-muted">{t.errors.unavailableLead}</p>
      <button onClick={reset} className="mt-8 h-11 rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-dark">
        {t.errors.retry}
      </button>
    </section>
  );
}
