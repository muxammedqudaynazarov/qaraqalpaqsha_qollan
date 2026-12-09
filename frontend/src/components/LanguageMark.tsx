import { languageMark, tintFor } from "@/lib/display";

const SIZES = { md: "h-10 w-10 text-[0.8125rem]", lg: "h-12 w-12 text-sm" } as const;

/** Til uchun kichik kod-belgi (HTML, JS, C++…) sokin rangli plitkada. */
export function LanguageMark({ slug, name, size = "md" }: { slug: string; name: string; size?: keyof typeof SIZES }) {
  const tint = tintFor(slug);
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-lg font-mono font-bold ${SIZES[size]}`} style={{ background: tint.bg, color: tint.fg }}>
      {languageMark(slug, name)}
    </span>
  );
}
