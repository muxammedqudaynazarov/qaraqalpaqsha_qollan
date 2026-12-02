import type { Metadata } from "next";
import { paths } from "./paths";
import type { AuthorRef } from "./types";

/** `<meta name="author" content="…">` (+ `<link rel="author">` muallif sahifasiga) — har bir muallif uchun. */
export function authorsMeta(authors: AuthorRef[] | undefined): Metadata["authors"] {
  return authors?.length ? authors.map((a) => ({ name: a.name, url: paths.author(a.slug) })) : undefined;
}
