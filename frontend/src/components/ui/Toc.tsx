import { t } from "@/lib/i18n/kaa";

export function Toc({ items }: { items: { id: string; label: string }[] }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={t.content.onThisPage} className="flex flex-col gap-2.5 text-sm">
      <span className="text-xs font-bold uppercase tracking-wider text-muted">{t.content.onThisPage}</span>
      {items.map((item) => (
        <a key={item.id} href={`#${item.id}`} className="text-muted no-underline hover:text-accent">{item.label}</a>
      ))}
    </nav>
  );
}
