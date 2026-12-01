import { t } from "@/lib/i18n/kaa";

export default function Home() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8">
      <h1 className="text-4xl font-extrabold tracking-tight">{t.home.titleStart} <span className="text-accent">{t.home.titleAccent}</span> {t.home.titleEnd}</h1>
    </section>
  );
}
