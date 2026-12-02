import Link from "next/link";

/** Ro'yxat qatori: sarlavha havola + o'ng tomonda kichik belgi. */
export function ListLink({ href, title, aside }: { href: string; title: string; aside?: React.ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 border-t border-[#eef1f4] py-3 text-[0.9375rem] first:border-t-0">
      <Link href={href} className="text-ink no-underline hover:text-accent">{title}</Link>
      {aside}
    </li>
  );
}
