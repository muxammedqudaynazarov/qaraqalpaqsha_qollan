/** Muallif rasmi yoki ismining bosh harfi. Google/Yandex rasmlari referrer'siz yuklanadi. */
export function AuthorAvatar({ name, url, size = 28 }: { name: string; url: string | null; size?: number }) {
  const style = { width: size, height: size };

  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- tashqi (OAuth) rasm, optimizatsiya kerak emas
    return <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" loading="lazy" className="shrink-0 rounded-full bg-surface object-cover" style={style} />;
  }

  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-dark" style={{ ...style, fontSize: size * 0.45 }}>
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
