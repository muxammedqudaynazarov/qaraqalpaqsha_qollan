import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

const MAX_TAGS = 50;

function secretMatches(given: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET ?? "";
  if (expected === "" || given === null) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Backend (Laravel) nashr qilingan kontent o'zgarganda shu yerga tag'larni yuboradi. */
export async function POST(request: Request): Promise<Response> {
  if (!secretMatches(request.headers.get("X-Revalidate-Secret"))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = body?.tags;
  if (!Array.isArray(tags) || tags.length > MAX_TAGS || !tags.every((tag) => typeof tag === "string" && tag.length <= 200)) {
    return Response.json({ error: "invalid tags" }, { status: 400 });
  }

  for (const tag of tags) revalidateTag(tag, "max");

  return Response.json({ revalidated: tags });
}
