import Link from "next/link";
import { t } from "@/lib/i18n/kaa";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[720px] px-5 py-24 text-center">
      <p className="font-mono text-sm text-subtle">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">{t.errors.notFoundTitle}</h1>
      <p className="mt-3 text-muted">{t.errors.notFoundLead}</p>
      <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-xl bg-accent px-5 font-semibold text-white no-underline hover:bg-accent-dark hover:text-white">
        {t.errors.backHome}
      </Link>
    </section>
  );
}
