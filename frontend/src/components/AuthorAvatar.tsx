import { initials, tintFor } from "@/lib/display";

/** Muallif rasmi yoki ismining bosh harflari (sokin rangda). Google/Yandex rasmlari referrer'siz yuklanadi. */
export function AuthorAvatar({ name, url, size = 28 }: { name: string; url: string | null; size?: number }) {
  const style = { width: size, height: size };

  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- tashqi (OAuth) rasm, optimizatsiya kerak emas
    return <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" loading="lazy" className="shrink-0 rounded-full bg-surface object-cover" style={style} />;
  }

  const letters = size >= 40 ? initials(name) : initials(name).charAt(0);
  const tint = tintFor(name);
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold" style={{ ...style, background: tint.bg, color: tint.fg, fontSize: size * (letters.length > 1 ? 0.36 : 0.45) }}>
      {letters}
    </span>
  );
}
