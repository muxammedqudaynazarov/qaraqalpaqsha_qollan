import Link from "next/link";
import { t } from "@/lib/i18n/kaa";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-ink no-underline hover:text-ink">
      <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink font-mono text-sm text-[#9fd8cf]">
        {"{ }"}
      </span>
      <span className="text-xl font-extrabold tracking-tight">{t.site.name}</span>
    </Link>
  );
}
