/** schema.org tuzilgan ma'lumot (qidiruv tizimlari uchun). `<` escape qilinadi — skript tegidan chiqib bo'lmaydi. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
