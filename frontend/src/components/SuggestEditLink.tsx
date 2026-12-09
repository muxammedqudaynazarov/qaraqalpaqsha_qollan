import Link from "next/link";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";

/** Material oxirida: "Qátelik taptıńız ba? Ózgertiw usınıw" — kirgan foydalanuvchi taklif yuboradi (Wikipedia kabi). */
export function SuggestEditLink({ type, id }: { type: string; id: number | undefined }) {
  if (!id) return null;

  return (
    <p className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-5 text-sm text-muted">
      <span>{t.suggestEdit.prompt}</span>
      <Link href={paths.suggest(type, id)} rel="nofollow" className="inline-flex items-center gap-1.5 font-semibold">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        {t.suggestEdit.link}
      </Link>
    </p>
  );
}
