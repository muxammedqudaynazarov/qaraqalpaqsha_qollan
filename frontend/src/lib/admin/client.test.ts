// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminApiError, createAdminClient } from "./client";

type Call = { url: string; init: RequestInit };

function clearCookies() {
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]?.trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

function json(status: number, body: unknown) {
  return new Response(body === null ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("admin client", () => {
  let calls: Call[];
  let responses: ((url: string) => Response)[];

  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    if (url.endsWith("/sanctum/csrf-cookie")) {
      document.cookie = `XSRF-TOKEN=${encodeURIComponent("tok=en/1")}; path=/`;
      return new Response(null, { status: 204 });
    }
    const next = responses.shift();
    return next ? next(url) : json(200, { data: null });
  });

  beforeEach(() => {
    calls = [];
    responses = [];
    clearCookies();
    fetchMock.mockClear();
  });
  afterEach(clearCookies);

  const client = () => createAdminClient("http://api.test/", fetchMock as unknown as typeof fetch);

  it("sends credentials and JSON headers without fetching a CSRF cookie for reads", async () => {
    responses.push(() => json(200, { data: { id: 1 } }));

    await expect(client().get("/me")).resolves.toEqual({ data: { id: 1 } });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("http://api.test/api/admin/me");
    expect(calls[0].init.credentials).toBe("include");
    const headers = new Headers(calls[0].init.headers);
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("X-Requested-With")).toBe("XMLHttpRequest");
  });

  it("fetches the CSRF cookie before the first write and sends the decoded token", async () => {
    await client().post("/login", { email: "a@b.c" });

    expect(calls.map((c) => c.url)).toEqual(["http://api.test/sanctum/csrf-cookie", "http://api.test/api/admin/login"]);
    const headers = new Headers(calls[1].init.headers);
    expect(headers.get("X-XSRF-TOKEN")).toBe("tok=en/1");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(calls[1].init.body).toBe(JSON.stringify({ email: "a@b.c" }));
  });

  it("reuses an existing CSRF cookie", async () => {
    document.cookie = "XSRF-TOKEN=bor; path=/";
    await client().put("/settings", {});

    expect(calls.map((c) => c.url)).toEqual(["http://api.test/api/admin/settings"]);
    expect(new Headers(calls[0].init.headers).get("X-XSRF-TOKEN")).toBe("bor");
  });

  it("refreshes the token and retries once after a 419", async () => {
    document.cookie = "XSRF-TOKEN=eski; path=/";
    responses.push(() => json(419, { message: "CSRF token mismatch." }), () => json(201, { data: { id: 7 } }));

    await expect(client().post("/content/articles", { title: "x" })).resolves.toEqual({ data: { id: 7 } });
    expect(calls.map((c) => c.url)).toEqual([
      "http://api.test/api/admin/content/articles",
      "http://api.test/sanctum/csrf-cookie",
      "http://api.test/api/admin/content/articles",
    ]);
  });

  it("turns validation failures into AdminApiError with field errors", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    responses.push(() => json(422, { message: "Email qáte.", errors: { email: ["Email qáte."] } }));

    const error = (await client().post("/login", {}).catch((e) => e)) as AdminApiError;
    expect(error).toBeInstanceOf(AdminApiError);
    expect(error.status).toBe(422);
    expect(error.message).toBe("Email qáte.");
    expect(error.errors).toEqual({ email: ["Email qáte."] });
  });

  it("exposes the error code the backend sends", async () => {
    responses.push(() => json(403, { message: "x", code: "password_change_required" }));

    const error = (await client().get("/dashboard").catch((e) => e)) as AdminApiError;
    expect(error.code).toBe("password_change_required");
  });

  it("returns null for 204 responses and sends DELETE", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    responses.push(() => new Response(null, { status: 204 }));

    await expect(client().del("/media/3")).resolves.toBeNull();
    expect(calls[0].init.method).toBe("DELETE");
  });

  it("uploads form data without forcing a JSON content type", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    const form = new FormData();
    form.append("file", new Blob(["x"]), "a.png");

    await client().upload("/media", form);
    expect(calls[0].init.body).toBe(form);
    expect(new Headers(calls[0].init.headers).has("Content-Type")).toBe(false);
  });
});
