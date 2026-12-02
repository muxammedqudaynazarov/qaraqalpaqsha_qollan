import { t } from "@/lib/i18n/kaa";

/** Oddiy GET forma — JS'siz ham ishlaydi. */
export function SearchBox({ id, large = false, defaultValue }: { id: string; large?: boolean; defaultValue?: string }) {
  return (
    <form role="search" action="/search" className="flex w-full gap-2">
      <label htmlFor={id} className="sr-only">{t.search.label}</label>
      <input
        id={id}
        name="q"
        type="search"
        minLength={2}
        maxLength={100}
        defaultValue={defaultValue}
        placeholder={large ? t.search.heroPlaceholder : t.search.placeholder}
        className={`min-w-0 flex-1 rounded-xl border border-[#c9d2da] bg-white px-4 text-ink placeholder:text-subtle ${large ? "h-14 text-base" : "h-11 text-[0.9375rem]"}`}
      />
      {large && (
        <button type="submit" className="h-14 rounded-xl bg-accent px-6 font-semibold text-white hover:bg-accent-dark">
          {t.search.button}
        </button>
      )}
    </form>
  );
}
