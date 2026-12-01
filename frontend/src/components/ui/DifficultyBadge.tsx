import { t } from "@/lib/i18n/kaa";

// Rang emas, to'q-ochlik bilan farqlanadi (spec 7).
const STYLES: Record<string, string> = {
  ansat: "bg-accent-soft text-accent-dark",
  orta: "bg-[#cfe6e2] text-accent-dark",
  quramali: "bg-accent-dark text-white",
};

export function DifficultyBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[value] ?? STYLES.ansat}`}>
      {t.difficulty[value] ?? value}
    </span>
  );
}
