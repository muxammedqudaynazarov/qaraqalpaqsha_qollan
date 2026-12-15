import { AuthorAvatar } from "@/components/AuthorAvatar";
import { courseOf, currentOf, NETWORKS, placeOf, STATUS_LABELS } from "@/lib/authorProfile";
import { displayName } from "@/lib/display";
import { t } from "@/lib/i18n/kaa";
import type { AuthorDetail } from "@/lib/types";

/** Ochiq avtor anketasi (LinkedIn uslubida): sarlavha kartasi, vaqt chizig'i va o'ng ustundagi qisqa ma'lumot. */

const p = t.authors.profile;
const statusOf = (a: Pick<AuthorDetail, "status">) => (a.status && a.status !== "other" ? STATUS_LABELS[a.status] : null);
const hostOf = (url: string) => { try { return new URL(url).host.replace(/^www\./, ""); } catch { return url; } };

/** Joriy o'qish joyining kursi (faqat talabada). */
export function currentCourse(a: AuthorDetail, now = new Date()): string | null {
  const study = a.status === "student" ? currentOf(a.education, now) : undefined;
  const course = study ? courseOf(study.start, now) : null;
  return course ? `${course}-kurs` : null;
}

export function ProfileHeader({ author }: { author: AuthorDetail }) {
  const place = placeOf(author);
  const status = statusOf(author);
  const networks = NETWORKS.filter((n) => author.links[n.key]);

  return (
    <header className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="h-32 bg-[linear-gradient(120deg,var(--color-accent-soft)_0%,var(--color-hero)_55%,#eef1f6_100%)] sm:h-44">
        {author.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element -- avtor yuklagan muqova (API media)
          <img src={author.cover_url} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="px-5 pb-6 sm:px-8">
        <div className="-mt-12 inline-block rounded-full bg-white p-1 sm:-mt-16">
          <AuthorAvatar name={author.name} url={author.avatar_url} size={120} />
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{displayName(author.name)}</h1>
        {author.headline && <p className="mt-1 text-lg text-muted">{author.headline}</p>}
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-subtle">
          {status && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-dark">{status}</span>}
          {place && (
            <span className="inline-flex items-center gap-1.5">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current"><path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.2 4.5 8.5 4.5 8.5s4.5-5.3 4.5-8.5A4.5 4.5 0 0 0 8 1.5Zm0 6.2A1.7 1.7 0 1 1 8 4.3a1.7 1.7 0 0 1 0 3.4Z" /></svg>
              {place}
            </span>
          )}
          <span>{t.authors.materials(author.published_count)}</span>
        </p>
        {networks.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={p.networks}>
            {networks.map((n) => (
              <li key={n.key}>
                <a href={author.links[n.key]} rel="me noopener noreferrer nofollow" target="_blank"
                  className="inline-flex items-center rounded-full border border-line px-3 py-1 text-sm font-medium text-ink no-underline hover:border-accent hover:text-accent">
                  {n.key === "website" ? hostOf(author.links[n.key]!) : n.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

type TimelineItem = { title: string; detail: string | null; start: number | null; end: number | null };

/** O'qish yoki ish joylari — xronologik ro'yxat. */
export function ProfileTimeline({ title, items, now = new Date(), current }: {
  title: string; items: TimelineItem[]; now?: Date; current?: (index: number) => string | null;
}) {
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold">{title}</h2>
      <ol className="mt-4 space-y-5 border-l border-line pl-5">
        {items.map((item, i) => {
          const span = item.start ? `${item.start} – ${item.end ?? p.present}` : item.end ? String(item.end) : null;
          const extra = [item.detail, current?.(i)].filter(Boolean).join(" · ");
          return (
            <li key={i} className="relative">
              <span aria-hidden="true" className={`absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-accent ${currentOf([item], now) ? "bg-accent" : "bg-white"}`} />
              <p className="font-semibold leading-snug">{item.title}</p>
              {extra && <p className="mt-0.5 text-muted">{extra}</p>}
              {span && <p className="mt-0.5 text-sm text-subtle">{span}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-subtle">{label}</dt>
      <dd className="mt-0.5 text-ink">{children}</dd>
    </div>
  );
}

/** O'ng ustun: tayyor matn (AI va qidiruv tizimlari uchun), asosiy faktlar, bilim sohalari va aloqa. */
export function ProfileAside({ author, summary, now = new Date() }: { author: AuthorDetail; summary: string; now?: Date }) {
  const status = statusOf(author);
  const study = currentOf(author.education, now);
  const work = currentOf(author.experience, now);
  const place = placeOf(author);
  const year = author.created_at ? new Date(author.created_at).getFullYear() : null;
  const course = currentCourse(author, now);

  return (
    <aside className="space-y-6 lg:sticky lg:top-24">
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-base font-bold">{p.summary}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{summary}</p>
        <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
          {status && <Fact label={p.status}>{status}</Fact>}
          {study && <Fact label={p.study}>{[study.school, course].filter(Boolean).join(" · ")}</Fact>}
          {work && <Fact label={p.work}>{[work.org, work.role].filter(Boolean).join(", ")}</Fact>}
          {place && <Fact label={p.place}>{place}</Fact>}
          {year && <Fact label={p.onSite}>{p.since(year)}</Fact>}
        </dl>
      </section>

      {author.skills.length > 0 && (
        <section>
          <h2 className="text-base font-bold">{p.skills}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {author.skills.map((s) => <li key={s} className="rounded-md bg-accent-soft px-2 py-0.5 text-sm font-medium text-accent-dark">{s}</li>)}
          </ul>
        </section>
      )}

      {(author.email || author.phone) && (
        <section>
          <h2 className="text-base font-bold">{p.contacts}</h2>
          <dl className="mt-3 space-y-3 text-sm">
            {author.email && <Fact label={p.email}><a href={`mailto:${author.email}`}>{author.email}</a></Fact>}
            {author.phone && <Fact label={p.phone}><a href={`tel:${author.phone.replace(/[^\d+]/g, "")}`}>{author.phone}</a></Fact>}
          </dl>
        </section>
      )}
    </aside>
  );
}
