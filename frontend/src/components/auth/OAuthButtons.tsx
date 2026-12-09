import { t } from "@/lib/i18n/kaa";

const LABELS = { google: t.auth.withGoogle, yandex: t.auth.withYandex, github: t.auth.withGithub } as const;

/** Google/Yandex/GitHub tugmalari — oddiy havolalar: brauzer API'dagi `/auth/{provider}/redirect` ga o'tadi. */
export function OAuthButtons({ apiUrl, providers }: { apiUrl: string; providers: string[] }) {
  const enabled = providers.filter((p): p is keyof typeof LABELS => p in LABELS);
  if (enabled.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5">
      {enabled.map((p) => (
        <a key={p} href={`${apiUrl.replace(/\/+$/, "")}/auth/${p}/redirect`}
          className="flex h-11 items-center justify-center rounded-xl border border-line bg-white font-semibold text-ink no-underline hover:border-accent hover:text-accent">
          {LABELS[p]}
        </a>
      ))}
    </div>
  );
}
