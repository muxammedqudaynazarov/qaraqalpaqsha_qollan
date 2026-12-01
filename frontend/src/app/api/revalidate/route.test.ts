import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }));

const { POST } = await import("./route");

const call = (body: unknown, secret?: string) =>
  POST(new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(secret !== undefined ? { "X-Revalidate-Secret": secret } : {}) },
    body: JSON.stringify(body),
  }));

describe("POST /api/revalidate", () => {
  beforeEach(() => vi.stubEnv("REVALIDATE_SECRET", "s3cret"));
  afterEach(() => {
    vi.unstubAllEnvs();
    revalidateTag.mockReset();
  });

  it("rejects a missing or wrong secret", async () => {
    expect((await call({ tags: ["content"] })).status).toBe(401);
    expect((await call({ tags: ["content"] }, "nope")).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects everything when no secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call({ tags: ["content"] }, "")).status).toBe(401);
  });

  it("revalidates each tag with the max profile", async () => {
    const response = await call({ tags: ["content", "lessons:cpp/x"] }, "s3cret");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: ["content", "lessons:cpp/x"] });
    expect(revalidateTag).toHaveBeenCalledWith("content", "max");
    expect(revalidateTag).toHaveBeenCalledWith("lessons:cpp/x", "max");
  });

  it("rejects malformed bodies", async () => {
    expect((await call({ tags: "content" }, "s3cret")).status).toBe(400);
    expect((await call({ tags: Array.from({ length: 51 }, (_, i) => `t${i}`) }, "s3cret")).status).toBe(400);
    expect((await call({ tags: [1] }, "s3cret")).status).toBe(400);
  });
});
