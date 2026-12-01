import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, apiGet, ApiUnavailableError } from "./api";

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

describe("api client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("API_URL", "http://api.test");
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("requests a lesson with page-specific cache tags", async () => {
    fetchMock.mockResolvedValue(ok({ data: { slug: "x", title: "X" } }));

    const lesson = await api.lesson("cpp", "x");

    expect(lesson?.title).toBe("X");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/courses/cpp/lessons/x");
    expect(init.next).toEqual({ revalidate: 300, tags: ["content", "lessons", "lessons:cpp/x"] });
  });

  it("returns null on 404", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));

    expect(await api.article("yoq")).toBeNull();
  });

  it("throws ApiUnavailableError on server errors and network failures", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
    await expect(apiGet("/home", [])).rejects.toBeInstanceOf(ApiUnavailableError);

    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(apiGet("/home", [])).rejects.toBeInstanceOf(ApiUnavailableError);
  });

  it("encodes slugs and query strings", async () => {
    fetchMock.mockImplementation(async () => ok({ data: { query: "a b", results: [] } }));

    await api.search("a b/../x");
    await api.referenceEntry("html", "a/b");

    expect(fetchMock.mock.calls[0][0]).toBe("http://api.test/api/v1/search?q=a+b%2F..%2Fx");
    expect(fetchMock.mock.calls[1][0]).toBe("http://api.test/api/v1/languages/html/reference/a%2Fb");
  });

  it("keeps pagination meta for lists", async () => {
    fetchMock.mockResolvedValue(ok({ data: [{ slug: "a" }], meta: { current_page: 2, last_page: 3, per_page: 20, total: 41 } }));

    const page = await api.articles(2, "css");

    expect(fetchMock.mock.calls[0][0]).toBe("http://api.test/api/v1/articles?page=2&language=css");
    expect(page?.meta.last_page).toBe(3);
    expect(page?.data).toHaveLength(1);
  });
});
