import { safeNext } from "@/lib/auth";
import { t } from "@/lib/i18n/kaa";

const LABELS = { google: t.auth.withGoogle, yandex: t.auth.withYandex, github: t.auth.withGithub } as const;

/** Google/Yandex/GitHub tugmalari — oddiy havolalar: brauzer API'dagi `/auth/{provider}/redirect` ga o'tadi. */
export function OAuthButtons({ apiUrl, providers, next, icons = {} }: {
  apiUrl: string; providers: string[]; next?: string | null; icons?: Partial<Record<string, string>>;
}) {
  const enabled = providers.filter((p): p is keyof typeof LABELS => p in LABELS);
  if (enabled.length === 0) return null;
  const back = safeNext(next);
  const suffix = back ? `?next=${encodeURIComponent(back)}` : "";

  return (
    <div className="flex flex-col gap-2.5">
      {enabled.map((p) => (
        <a key={p} href={`${apiUrl.replace(/\/+$/, "")}/auth/${p}/redirect${suffix}`}
          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-line bg-white font-semibold text-ink no-underline hover:border-accent hover:text-accent">
          {icons[p] && (
            // eslint-disable-next-line @next/next/no-img-element -- kichik statik logotip
            <img src={icons[p]} alt="" width={20} height={20} className="h-5 w-5 shrink-0 object-contain" />
          )}
          {LABELS[p]}
        </a>
      ))}
    </div>
  );
}
